import * as SQLite from 'expo-sqlite';
let db;
const makeId = p => `${p}_${Date.now()}_${Math.random().toString(36).slice(2,8)}`;
const now = () => new Date().toISOString();
export async function getDb(){if(!db)db=await SQLite.openDatabaseAsync('shri_krishna_shop_v2.db');return db;}
async function addColumnIfMissing(d,table,column,definition){
 const cols=await d.getAllAsync(`PRAGMA table_info(${table})`);
 if(!cols.some(c=>c.name===column))await d.execAsync(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
}
export async function initDb(){
 const d=await getDb();
 await d.execAsync(`
 PRAGMA journal_mode=WAL;
 CREATE TABLE IF NOT EXISTS products(
 id TEXT PRIMARY KEY,name TEXT NOT NULL,sku TEXT,bag_weight_kg REAL NOT NULL DEFAULT 50,
 purchase_rate REAL NOT NULL DEFAULT 0,selling_rate REAL NOT NULL DEFAULT 0,
 stock_kg REAL NOT NULL DEFAULT 0,low_stock_kg REAL NOT NULL DEFAULT 100,
 active INTEGER NOT NULL DEFAULT 1,created_at TEXT NOT NULL,stock_bags REAL NOT NULL DEFAULT 0);
 CREATE TABLE IF NOT EXISTS customers(id TEXT PRIMARY KEY,name TEXT NOT NULL,phone TEXT,created_at TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS suppliers(id TEXT PRIMARY KEY,name TEXT,phone TEXT,created_at TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS sales(id TEXT PRIMARY KEY,invoice_no TEXT UNIQUE NOT NULL,customer_id TEXT,customer_name TEXT,total REAL NOT NULL,paid REAL NOT NULL,payment_mode TEXT NOT NULL,sale_date TEXT NOT NULL,note TEXT);
 CREATE TABLE IF NOT EXISTS sale_items(id TEXT PRIMARY KEY,sale_id TEXT NOT NULL,product_id TEXT NOT NULL,product_name TEXT NOT NULL,quantity_kg REAL NOT NULL,unit TEXT NOT NULL,rate_kg REAL NOT NULL,cost_kg REAL NOT NULL,line_total REAL NOT NULL);
 CREATE TABLE IF NOT EXISTS purchases(id TEXT PRIMARY KEY,supplier_id TEXT,supplier_name TEXT,total REAL NOT NULL,paid REAL NOT NULL,purchase_date TEXT NOT NULL,note TEXT);
 CREATE TABLE IF NOT EXISTS purchase_items(id TEXT PRIMARY KEY,purchase_id TEXT NOT NULL,product_id TEXT NOT NULL,product_name TEXT NOT NULL,quantity_kg REAL NOT NULL,rate_kg REAL NOT NULL,line_total REAL NOT NULL);
 CREATE TABLE IF NOT EXISTS payments(id TEXT PRIMARY KEY,customer_id TEXT,customer_name TEXT,amount REAL NOT NULL,method TEXT NOT NULL,payment_date TEXT NOT NULL,note TEXT);
 CREATE TABLE IF NOT EXISTS expenses(id TEXT PRIMARY KEY,category TEXT NOT NULL,amount REAL NOT NULL,expense_date TEXT NOT NULL,note TEXT);
 CREATE TABLE IF NOT EXISTS stock_movements(id TEXT PRIMARY KEY,product_id TEXT NOT NULL,type TEXT NOT NULL,quantity_kg REAL NOT NULL,created_at TEXT NOT NULL,note TEXT);
 CREATE TABLE IF NOT EXISTS schema_migrations(name TEXT PRIMARY KEY,applied_at TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS sale_payments(id TEXT PRIMARY KEY,sale_id TEXT NOT NULL,method TEXT NOT NULL,amount REAL NOT NULL,paid_at TEXT NOT NULL);
 
 `);
 await addColumnIfMissing(d,'products','stock_bags','REAL NOT NULL DEFAULT 0');
 await addColumnIfMissing(d,'sales','discount','REAL NOT NULL DEFAULT 0');
 await addColumnIfMissing(d,'sales','cash_received','REAL NOT NULL DEFAULT 0');
 await addColumnIfMissing(d,'sales','online_received','REAL NOT NULL DEFAULT 0');
 await addColumnIfMissing(d,'sales','bill_date','TEXT');
 await d.runAsync("UPDATE sales SET bill_date=sale_date WHERE bill_date IS NULL");
 await addColumnIfMissing(d,'sale_items','quantity','REAL NOT NULL DEFAULT 0');
 await addColumnIfMissing(d,'sale_items','quantity_kg_equiv','REAL NOT NULL DEFAULT 0');
 await addColumnIfMissing(d,'purchase_items','quantity','REAL NOT NULL DEFAULT 0');
 await addColumnIfMissing(d,'purchase_items','unit','TEXT NOT NULL DEFAULT "kg"');
 await addColumnIfMissing(d,'purchase_items','quantity_kg_equiv','REAL NOT NULL DEFAULT 0');
 await addColumnIfMissing(d,'stock_movements','quantity','REAL NOT NULL DEFAULT 0');
 await addColumnIfMissing(d,'stock_movements','unit','TEXT NOT NULL DEFAULT "kg"');
 await d.runAsync(`UPDATE sale_items SET quantity=quantity_kg,quantity_kg_equiv=quantity_kg WHERE quantity=0 AND quantity_kg>0`);
 await d.runAsync(`UPDATE purchase_items SET quantity=quantity_kg,quantity_kg_equiv=quantity_kg WHERE quantity=0 AND quantity_kg>0`);
 // Convert balances created by the previous bags/kg patch into one canonical KG balance ONCE.
 const migration=await d.getFirstAsync('SELECT name FROM schema_migrations WHERE name=?','canonical_total_kg_v1');
 if(!migration){
  await d.withTransactionAsync(async()=>{
   await d.runAsync('UPDATE products SET stock_kg=COALESCE(stock_kg,0)+(COALESCE(stock_bags,0)*COALESCE(bag_weight_kg,50)),stock_bags=0');
   await d.runAsync('INSERT INTO schema_migrations(name,applied_at) VALUES(?,?)','canonical_total_kg_v1',now());
  });
 }
 const count=await d.getFirstAsync('SELECT COUNT(*) n FROM products');
 if(!count?.n){
  for(const name of ['Khal','Tiwana','Milkraj Diamond Mash']){
   await d.runAsync('INSERT INTO products(id,name,sku,bag_weight_kg,purchase_rate,selling_rate,stock_kg,low_stock_kg,active,created_at,stock_bags) VALUES(?,?,?,?,?,?,?,?,1,?,0)',
    makeId('prd'),name,name.replace(/[^a-z]/gi,'').toUpperCase(),50,0,0,0,100,now());
  }
 }
}
export async function products(){return (await getDb()).getAllAsync('SELECT * FROM products WHERE active=1 ORDER BY name');}
export async function saveProduct(p){
 const d=await getDb(),t=now();
 if(p.id){await d.runAsync('UPDATE products SET name=?,sku=?,bag_weight_kg=?,purchase_rate=?,selling_rate=?,low_stock_kg=? WHERE id=?',p.name,p.sku||null,p.bag,p.buy,p.sell,p.low,p.id);return;}
 const pid=makeId('prd'),openingKg=Number(p.openingKg||0)+Number(p.openingBags||0)*Number(p.bag);
 await d.runAsync('INSERT INTO products(id,name,sku,bag_weight_kg,purchase_rate,selling_rate,stock_kg,low_stock_kg,active,created_at,stock_bags) VALUES(?,?,?,?,?,?,?,?,1,?,0)',
 pid,p.name,p.sku||null,p.bag,p.buy,p.sell,openingKg,p.low,t);
}
export async function removeProduct(pid){await (await getDb()).runAsync('UPDATE products SET active=0 WHERE id=?',pid);}
export async function customers(){return (await getDb()).getAllAsync('SELECT MIN(id) id, name, MAX(phone) phone, MIN(created_at) created_at FROM customers GROUP BY LOWER(TRIM(name)) ORDER BY name');}
export async function deleteCustomer(cid){
 const d=await getDb();
 const c=await d.getFirstAsync('SELECT id,name FROM customers WHERE id=?',cid);
 if(!c)return;
 // Check only this exact customer ID. Earlier name-based matching blocked
 // deletion when a different customer with the same name had old history.
 const refs=await d.getFirstAsync(
  'SELECT (SELECT COUNT(*) FROM sales WHERE customer_id=?)+(SELECT COUNT(*) FROM payments WHERE customer_id=?) n',
  cid,cid
 );
 if(Number(refs?.n||0)>0)throw Error('Is party ke bills ya payment history linked hain. History safe rakhne ke liye ise delete nahi kiya.');
 await d.runAsync('DELETE FROM customers WHERE id=?',cid);
}
export async function addCustomer(name,phone){
 const d=await getDb(),found=await d.getFirstAsync('SELECT * FROM customers WHERE name=? AND COALESCE(phone,"")=COALESCE(?,"")',name,phone||'');
 if(found)return found.id;const cid=makeId('cus');await d.runAsync('INSERT INTO customers VALUES(?,?,?,?)',cid,name,phone||null,now());return cid;
}
export async function savePurchase(p){
 const d=await getDb(),t=now();
 const qty=Number(p.quantity),unit=p.unit==='bag'?'bag':'kg',bagWeight=Number(p.product.bag_weight_kg);
 const kgEquiv=unit==='bag'?qty*bagWeight:qty,total=kgEquiv*Number(p.rate);
 if(!(qty>0))throw new Error('Quantity must be greater than zero.');
 if(p.id){
  await d.withTransactionAsync(async()=>{
   const old=await d.getFirstAsync('SELECT * FROM purchases WHERE id=?',p.id);
   const item=await d.getFirstAsync('SELECT * FROM purchase_items WHERE purchase_id=? LIMIT 1',p.id);
   if(!old||!item)throw new Error('Purchase record not found.');
   if(item.product_id!==p.product.id)throw new Error('Edited purchase must keep the same product. Product change ke liye purchase delete karke nayi purchase banayein.');
   const oldKg=Number(item.quantity_kg_equiv||item.quantity_kg||0),delta=kgEquiv-oldKg;
   const cur=await d.getFirstAsync('SELECT stock_kg,purchase_rate FROM products WHERE id=?',item.product_id);
   if(!cur)throw new Error('Product not found.');
   const currentKg=Number(cur.stock_kg||0);
   if(delta<0&&currentKg+0.0001<Math.abs(delta))throw new Error('Is purchase ka stock pehle hi sell/use ho chuka hai; quantity kam nahi kar sakte.');
   const nextKg=currentKg+delta;
   const oldValue=oldKg*Number(item.rate_kg||0),newValue=kgEquiv*Number(p.rate);
   const nextRate=nextKg>0?Math.max(0,(currentKg*Number(cur.purchase_rate||0)-oldValue+newValue)/nextKg):Number(p.rate);
   await d.runAsync('UPDATE products SET stock_kg=?,stock_bags=0,purchase_rate=? WHERE id=?',nextKg,nextRate,item.product_id);
   await d.runAsync('UPDATE purchases SET supplier_name=?,total=?,paid=?,note=? WHERE id=?',p.supplier||'Walk-in supplier',total,Number(p.paid||0),p.note||null,p.id);
   await d.runAsync('UPDATE purchase_items SET product_name=?,quantity_kg=?,rate_kg=?,line_total=?,quantity=?,unit=?,quantity_kg_equiv=? WHERE id=?',
    p.product.name,kgEquiv,Number(p.rate),total,qty,unit,kgEquiv,item.id);
   await d.runAsync("DELETE FROM stock_movements WHERE product_id=? AND type='purchase' AND created_at=? AND note='Purchase' AND ABS(quantity_kg-?)<0.0001",item.product_id,old.purchase_date,oldKg);
   await d.runAsync('INSERT INTO stock_movements(id,product_id,type,quantity_kg,created_at,note,quantity,unit) VALUES(?,?,?,?,?,?,?,?)',
    makeId('mov'),item.product_id,'purchase',kgEquiv,old.purchase_date,'Purchase',qty,unit);
  });
  return;
 }
 const pid=makeId('pur');
 const supplierId=p.supplier?await (async()=>{let s=await d.getFirstAsync('SELECT id FROM suppliers WHERE name=?',p.supplier);if(s)return s.id;let x=makeId('sup');await d.runAsync('INSERT INTO suppliers VALUES(?,?,?,?)',x,p.supplier,null,t);return x;})():null;
 await d.withTransactionAsync(async()=>{
  await d.runAsync('INSERT INTO purchases VALUES(?,?,?,?,?,?,?)',pid,supplierId,p.supplier||'Walk-in supplier',total,Number(p.paid||0),t,p.note||null);
  await d.runAsync('INSERT INTO purchase_items(id,purchase_id,product_id,product_name,quantity_kg,rate_kg,line_total,quantity,unit,quantity_kg_equiv) VALUES(?,?,?,?,?,?,?,?,?,?)',
   makeId('pi'),pid,p.product.id,p.product.name,kgEquiv,Number(p.rate),total,qty,unit,kgEquiv);
  const cur=await d.getFirstAsync('SELECT stock_kg,purchase_rate FROM products WHERE id=?',p.product.id);
  const oldKg=Number(cur.stock_kg),newKg=oldKg+kgEquiv;
  const avg=newKg>0?((oldKg*Number(cur.purchase_rate))+(kgEquiv*Number(p.rate)))/newKg:Number(p.rate);
  await d.runAsync('UPDATE products SET stock_kg=?,stock_bags=0,purchase_rate=? WHERE id=?',newKg,avg,p.product.id);
  await d.runAsync('INSERT INTO stock_movements(id,product_id,type,quantity_kg,created_at,note,quantity,unit) VALUES(?,?,?,?,?,?,?,?)',
   makeId('mov'),p.product.id,'purchase',kgEquiv,t,'Purchase',qty,unit);
 });
}
export async function saveSale(s){
 const d=await getDb(),sid=makeId('sal'),t=now(),inv='SK-'+Date.now().toString().slice(-8);
 const customerId=s.customer?await addCustomer(s.customer,s.phone):null;
 const unit=s.unit==='bag'?'bag':'kg',qty=Number(s.quantity),bagWeight=Number(s.product.bag_weight_kg);
 const kgEquiv=unit==='bag'?qty*bagWeight:qty;
 const paid=s.mode==='credit'?0:(s.mode==='partial'?Number(s.paid||0):s.total);
 if(!(qty>0))throw new Error('Quantity must be greater than zero.');
 if(paid>s.total)throw new Error('Received amount cannot exceed bill total.');
 const cur=await d.getFirstAsync('SELECT stock_kg,purchase_rate FROM products WHERE id=?',s.product.id);
 const availableKg=Number(cur.stock_kg);
 if(kgEquiv>availableKg+0.000001)throw new Error(`Insufficient stock. Available: ${availableKg} KG (${(availableKg/bagWeight).toFixed(2)} bags).`);
 await d.withTransactionAsync(async()=>{
  await d.runAsync('INSERT INTO sales VALUES(?,?,?,?,?,?,?,?,?)',sid,inv,customerId,s.customer||'Walk-in customer',s.total,paid,s.mode,t,s.note||null);
  await d.runAsync('INSERT INTO sale_items(id,sale_id,product_id,product_name,quantity_kg,unit,rate_kg,cost_kg,line_total,quantity,quantity_kg_equiv) VALUES(?,?,?,?,?,?,?,?,?,?,?)',
   makeId('si'),sid,s.product.id,s.product.name,kgEquiv,unit,s.rate,cur.purchase_rate,s.total,qty,kgEquiv);
  await d.runAsync('UPDATE products SET stock_kg=stock_kg-?,stock_bags=0 WHERE id=?',kgEquiv,s.product.id);
  await d.runAsync('INSERT INTO stock_movements(id,product_id,type,quantity_kg,created_at,note,quantity,unit) VALUES(?,?,?,?,?,?,?,?)',
   makeId('mov'),s.product.id,'sale',-kgEquiv,t,inv,qty,unit);
  if(paid>0)await d.runAsync('INSERT INTO payments VALUES(?,?,?,?,?,?,?)',makeId('pay'),customerId,s.customer||'Walk-in customer',paid,s.method||'cash',t,`Payment for ${inv}`);
 });
 return inv;
}

export async function savePartyBill(b){
 const d=await getDb(),sid=makeId('sal'),created=now();
 const billDate=b.billDate?new Date(b.billDate+'T12:00:00').toISOString():created;
 const customerId=b.customer?await addCustomer(b.customer,b.phone):null;
 if(!b.items?.length)throw new Error('Add at least one item.');
 let subtotal=0;
 const prepared=b.items.map(it=>{
  const qty=Number(it.quantity),unit=it.unit==='bag'?'bag':'kg',kg=unit==='bag'?qty*Number(it.product.bag_weight_kg):qty;
  const rate=Number(it.rate),line=kg*rate;
  if(!(qty>0&&rate>=0))throw new Error('Check item quantity and rate.');
  subtotal+=line;return {...it,qty,unit,kg,line};
 });
 const discount=Math.max(0,Number(b.discount||0));
 if(discount>subtotal)throw new Error('Discount cannot exceed subtotal.');
 const total=subtotal-discount,cash=Math.max(0,Number(b.cashReceived||0)),online=Math.max(0,Number(b.onlineReceived||0));
 if(cash+online>total+0.001)throw new Error('Received amount cannot exceed bill total.');
 const due=total-cash-online,invoice='SK-'+Date.now().toString().slice(-8);
 await d.withTransactionAsync(async()=>{
  await d.runAsync('INSERT INTO sales(id,invoice_no,customer_id,customer_name,total,paid,payment_mode,sale_date,note,discount,cash_received,online_received,bill_date) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)',
   sid,invoice,customerId,b.customer||'Walk-in customer',total,cash+online,due<=0?'paid':(cash+online>0?'partial':'credit'),created,b.note||null,discount,cash,online,billDate);
  for(const it of prepared){
   const cur=await d.getFirstAsync('SELECT stock_kg,purchase_rate FROM products WHERE id=?',it.product.id);
   if(it.kg>Number(cur.stock_kg)+0.000001)throw new Error(`Insufficient stock for ${it.product.name}. Available ${Number(cur.stock_kg)} KG.`);
   const cost=Number(cur.purchase_rate||it.product.purchase_rate||0);
   await d.runAsync('INSERT INTO sale_items(id,sale_id,product_id,product_name,quantity_kg,unit,rate_kg,cost_kg,line_total,quantity,quantity_kg_equiv) VALUES(?,?,?,?,?,?,?,?,?,?,?)',
    makeId('si'),sid,it.product.id,it.product.name,it.kg,it.unit,it.rate,cost,it.line,it.qty,it.kg);
   await d.runAsync('UPDATE products SET stock_kg=stock_kg-?,stock_bags=0 WHERE id=?',it.kg,it.product.id);
   await d.runAsync('INSERT INTO stock_movements(id,product_id,type,quantity_kg,created_at,note,quantity,unit) VALUES(?,?,?,?,?,?,?,?)',
    makeId('mov'),it.product.id,'sale',-it.kg,created,invoice,it.qty,it.unit);
  }
  if(cash>0){await d.runAsync('INSERT INTO sale_payments VALUES(?,?,?,?,?)',makeId('sp'),sid,'cash',cash,created);await d.runAsync('INSERT INTO payments VALUES(?,?,?,?,?,?,?)',makeId('pay'),customerId,b.customer||'Walk-in customer',cash,'cash',created,`Cash for ${invoice}`);}
  if(online>0){await d.runAsync('INSERT INTO sale_payments VALUES(?,?,?,?,?)',makeId('sp'),sid,'upi',online,created);await d.runAsync('INSERT INTO payments VALUES(?,?,?,?,?,?,?)',makeId('pay'),customerId,b.customer||'Walk-in customer',online,'upi',created,`Online for ${invoice}`);}
 });
 return {invoice,subtotal,discount,total,cash,online,due};
}

export async function getSaleForEdit(saleId){
 const d=await getDb();
 const sale=await d.getFirstAsync('SELECT * FROM sales WHERE id=?',saleId);
 if(!sale)throw new Error('Bill not found.');
 const items=await d.getAllAsync('SELECT * FROM sale_items WHERE sale_id=? ORDER BY rowid',saleId);
 const customer=sale.customer_id?await d.getFirstAsync('SELECT phone FROM customers WHERE id=?',sale.customer_id):null;
 return {sale,phone:customer?.phone||'',items};
}
export async function updatePartyBill(saleId,b){
 const d=await getDb();
 if(!b.items?.length)throw new Error('Add at least one item.');
 const prepared=b.items.map(it=>{const qty=Number(it.quantity),unit=it.unit==='bag'?'bag':'kg',kg=unit==='bag'?qty*Number(it.product.bag_weight_kg):qty,rate=Number(it.rate),line=kg*rate;if(!(qty>0&&rate>=0))throw new Error('Check item quantity and rate.');return {...it,qty,unit,kg,rate,line};});
 const subtotal=prepared.reduce((a,x)=>a+x.line,0),discount=Math.max(0,Number(b.discount||0));
 if(discount>subtotal)throw new Error('Discount cannot exceed subtotal.');
 const total=subtotal-discount,cash=Math.max(0,Number(b.cashReceived||0)),online=Math.max(0,Number(b.onlineReceived||0));
 if(cash+online>total+0.001)throw new Error('Received amount cannot exceed bill total.');
 const customerId=b.customer?await addCustomer(b.customer,b.phone):null;
 await d.withTransactionAsync(async()=>{
  const old=await d.getFirstAsync('SELECT * FROM sales WHERE id=?',saleId);if(!old)throw new Error('Bill not found.');
  const oldItems=await d.getAllAsync('SELECT product_id,COALESCE(NULLIF(quantity_kg_equiv,0),quantity_kg) kg FROM sale_items WHERE sale_id=?',saleId);
  // Return the old bill quantities before validating the replacement quantities.
  for(const it of oldItems)await d.runAsync('UPDATE products SET stock_kg=stock_kg+?,stock_bags=0 WHERE id=?',Number(it.kg||0),it.product_id);
  const requiredByProduct=new Map();
  for(const it of prepared)requiredByProduct.set(it.product.id,(requiredByProduct.get(it.product.id)||0)+it.kg);
  for(const [productId,requiredKg] of requiredByProduct){
   const cur=await d.getFirstAsync('SELECT stock_kg,name FROM products WHERE id=? AND active=1',productId);
   if(!cur)throw new Error(`Product ${prepared.find(x=>x.product.id===productId)?.product.name||'selected product'} is unavailable.`);
   if(requiredKg>Number(cur.stock_kg)+0.000001)throw new Error(`Insufficient stock for ${cur.name}. Available ${Number(cur.stock_kg)} KG, required ${requiredKg} KG.`);
  }
  await d.runAsync('DELETE FROM stock_movements WHERE note=?',old.invoice_no);
  await d.runAsync('DELETE FROM payments WHERE note LIKE ?',`%${old.invoice_no}%`);
  await d.runAsync('DELETE FROM sale_payments WHERE sale_id=?',saleId);
  await d.runAsync('DELETE FROM sale_items WHERE sale_id=?',saleId);
  const due=total-cash-online,stamp=now(),billDate=b.billDate?new Date(b.billDate+'T12:00:00').toISOString():old.bill_date||old.sale_date;
  await d.runAsync('UPDATE sales SET customer_id=?,customer_name=?,total=?,paid=?,payment_mode=?,note=?,discount=?,cash_received=?,online_received=?,bill_date=? WHERE id=?',customerId,b.customer||'Walk-in customer',total,cash+online,due<=0?'paid':(cash+online>0?'partial':'credit'),b.note||null,discount,cash,online,billDate,saleId);
  for(const it of prepared){
   const cur=await d.getFirstAsync('SELECT stock_kg,purchase_rate FROM products WHERE id=?',it.product.id),cost=Number(cur.purchase_rate||it.product.purchase_rate||0);
   await d.runAsync('INSERT INTO sale_items(id,sale_id,product_id,product_name,quantity_kg,unit,rate_kg,cost_kg,line_total,quantity,quantity_kg_equiv) VALUES(?,?,?,?,?,?,?,?,?,?,?)',makeId('si'),saleId,it.product.id,it.product.name,it.kg,it.unit,it.rate,cost,it.line,it.qty,it.kg);
   await d.runAsync('UPDATE products SET stock_kg=stock_kg-?,stock_bags=0 WHERE id=?',it.kg,it.product.id);
   await d.runAsync('INSERT INTO stock_movements(id,product_id,type,quantity_kg,created_at,note,quantity,unit) VALUES(?,?,?,?,?,?,?,?)',makeId('mov'),it.product.id,'sale',-it.kg,stamp,old.invoice_no,it.qty,it.unit);
  }
  if(cash>0){await d.runAsync('INSERT INTO sale_payments VALUES(?,?,?,?,?)',makeId('sp'),saleId,'cash',cash,stamp);await d.runAsync('INSERT INTO payments VALUES(?,?,?,?,?,?,?)',makeId('pay'),customerId,b.customer||'Walk-in customer',cash,'cash',stamp,`Cash for ${old.invoice_no}`);}
  if(online>0){await d.runAsync('INSERT INTO sale_payments VALUES(?,?,?,?,?)',makeId('sp'),saleId,'upi',online,stamp);await d.runAsync('INSERT INTO payments VALUES(?,?,?,?,?,?,?)',makeId('pay'),customerId,b.customer||'Walk-in customer',online,'upi',stamp,`Online for ${old.invoice_no}`);}
 });
 return {invoice:(await d.getFirstAsync('SELECT invoice_no FROM sales WHERE id=?',saleId)).invoice_no,subtotal,discount,total,cash,online,due:total-cash-online};
}

export async function partyLedger(customerId,startDate='',endDate=''){
 const d=await getDb();
 const args=[customerId];
 let where='s.customer_id=?';
 if(startDate){where+=' AND date(COALESCE(s.bill_date,s.sale_date))>=date(?)';args.push(startDate);}
 if(endDate){where+=' AND date(COALESCE(s.bill_date,s.sale_date))<=date(?)';args.push(endDate);}
 const bills=await d.getAllAsync(`SELECT s.*,COALESCE((SELECT SUM(amount) FROM sale_payments sp WHERE sp.sale_id=s.id),s.paid) received FROM sales s WHERE ${where} ORDER BY COALESCE(s.bill_date,s.sale_date) DESC`,...args);
 const items=await d.getAllAsync(`SELECT si.*,s.invoice_no,s.bill_date,s.sale_date FROM sale_items si JOIN sales s ON s.id=si.sale_id WHERE ${where} ORDER BY s.sale_date DESC`,...args);
 return {bills,items};
}

export async function receivePayment(p){const d=await getDb(),cid=await addCustomer(p.customer,p.phone);await d.runAsync('INSERT INTO payments VALUES(?,?,?,?,?,?,?)',makeId('pay'),cid,p.customer,p.amount,p.method,now(),p.note||'Udhaar recovery');}
export async function saveExpense(e){
 const db=await getDb();
 if(e.id){await db.runAsync('UPDATE expenses SET category=?,amount=?,note=? WHERE id=?',e.category,Number(e.amount),e.note||null,e.id);}
 else{await db.runAsync('INSERT INTO expenses VALUES(?,?,?,?,?)',makeId('exp'),e.category,Number(e.amount),now(),e.note||null);}
}
export async function deleteExpense(id){await (await getDb()).runAsync('DELETE FROM expenses WHERE id=?',id);}
export async function dashboard(){
 const d=await getDb();
 const [p,s,pu,ex,low]=await Promise.all([
  d.getFirstAsync('SELECT COUNT(*) n,COALESCE(SUM(stock_kg*purchase_rate),0) value,COALESCE(SUM(stock_kg),0) kg FROM products WHERE active=1'),
  d.getFirstAsync("SELECT COALESCE(SUM(total),0) total,COALESCE(SUM(paid),0) paid FROM sales WHERE date(sale_date)=date('now','localtime')"),
  d.getFirstAsync("SELECT COALESCE(SUM(total),0) total FROM purchases WHERE date(purchase_date)=date('now','localtime')"),
  d.getFirstAsync("SELECT COALESCE(SUM(amount),0) total FROM expenses WHERE date(expense_date)=date('now','localtime')"),
  d.getFirstAsync('SELECT COUNT(*) n FROM products WHERE active=1 AND stock_kg<=low_stock_kg')
 ]);
 const balances=await customerBalances();
 const due=balances.reduce((sum,c)=>sum+Math.max(0,Number(c.balance||0)),0);
 return {products:p?.n||0,stockValue:p?.value||0,stockKg:p?.kg||0,todaySales:s?.total||0,todayReceived:s?.paid||0,todayPurchases:pu?.total||0,todayExpenses:ex?.total||0,receivables:due,lowStock:low?.n||0};
}
export async function recentSales(){return (await getDb()).getAllAsync('SELECT * FROM sales ORDER BY sale_date DESC LIMIT 30');}
export async function reportData(){
 const d=await getDb();
 const [sales,purchases,expenses,items]=await Promise.all([
  d.getFirstAsync('SELECT COALESCE(SUM(total),0) total,COALESCE(SUM(paid),0) paid FROM sales'),
  d.getFirstAsync('SELECT COALESCE(SUM(total),0) total FROM purchases'),
  d.getFirstAsync('SELECT COALESCE(SUM(amount),0) total FROM expenses'),
  d.getAllAsync(`SELECT si.id,si.sale_id,si.product_id,si.product_name,si.quantity_kg,
    COALESCE(NULLIF(si.quantity_kg_equiv,0),si.quantity_kg) qty_kg,
    si.rate_kg,si.cost_kg,si.line_total,s.discount,p.purchase_rate current_purchase_rate
    FROM sale_items si
    JOIN sales s ON s.id=si.sale_id
    LEFT JOIN products p ON p.id=si.product_id`)
 ]);
 // Allocate each bill's discount proportionally across its items before
 // calculating revenue/profit. This ensures a discount reduces profit rather
 // than being accidentally counted as extra income.
 const billSubtotals={};
 for(const x of items) billSubtotals[x.sale_id]=(billSubtotals[x.sale_id]||0)+Number(x.line_total||0);
 const totals=items.reduce((acc,x)=>{
  const qty=Number(x.qty_kg||0);
  const line=Number(x.line_total||0);
  const subtotal=billSubtotals[x.sale_id]||0;
  const billDiscount=Math.max(0,Number(x.discount||0));
  const allocatedDiscount=subtotal>0?billDiscount*(line/subtotal):0;
  const revenue=Math.max(0,line-allocatedDiscount);
  const unitCost=Number(x.cost_kg)>0?Number(x.cost_kg):Number(x.current_purchase_rate||0);
  const cost=unitCost*qty;
  acc.revenue+=revenue;
  acc.discount+=allocatedDiscount;
  acc.cogs+=cost;
  return acc;
 },{revenue:0,discount:0,cogs:0});
 const gross=totals.revenue-totals.cogs;
 const expenseTotal=Number(expenses?.total||0);
 return {
  sales:Number(sales?.total||0),
  received:Number(sales?.paid||0),
  purchases:Number(purchases?.total||0),
  expenses:expenseTotal,
  revenue:totals.revenue,
  discount:totals.discount,
  costOfGoodsSold:totals.cogs,
  gross,
  net:gross-expenseTotal
 };
}

export async function reportDataRange(startDate,endDate){
 const d=await getDb();
 const start=String(startDate||'').trim(),end=String(endDate||'').trim();
 if(start&&!/^\d{4}-\d{2}-\d{2}$/.test(start))throw new Error('From date YYYY-MM-DD format mein dalein.');
 if(end&&!/^\d{4}-\d{2}-\d{2}$/.test(end))throw new Error('To date YYYY-MM-DD format mein dalein.');
 if(start&&end&&start>end)throw new Error('From date, To date se pehle honi chahiye.');
 const where=(col)=>{const clauses=[],args=[];if(start){clauses.push(`date(${col})>=date(?)`);args.push(start);}if(end){clauses.push(`date(${col})<=date(?)`);args.push(end);}return {sql:clauses.length?' WHERE '+clauses.join(' AND '):'',args};};
 const sw=where('COALESCE(s.bill_date,s.sale_date)'),pw=where('p.purchase_date'),ew=where('e.expense_date');
 const [sales,purchases,expenses,items]=await Promise.all([
  d.getFirstAsync(`SELECT COALESCE(SUM(s.total),0) total,COALESCE(SUM(s.paid),0) paid FROM sales s${sw.sql}`,...sw.args),
  d.getFirstAsync(`SELECT COALESCE(SUM(p.total),0) total FROM purchases p${pw.sql}`,...pw.args),
  d.getFirstAsync(`SELECT COALESCE(SUM(e.amount),0) total FROM expenses e${ew.sql}`,...ew.args),
  d.getAllAsync(`SELECT si.id,si.sale_id,si.product_id,si.product_name,COALESCE(NULLIF(si.quantity_kg_equiv,0),si.quantity_kg) qty_kg,si.rate_kg,si.cost_kg,si.line_total,s.discount,p.purchase_rate current_purchase_rate
   FROM sale_items si JOIN sales s ON s.id=si.sale_id LEFT JOIN products p ON p.id=si.product_id
   WHERE date(COALESCE(s.bill_date,s.sale_date))>=date(?) AND date(COALESCE(s.bill_date,s.sale_date))<=date(?)`,start||'0001-01-01',end||'9999-12-31')
 ]);
 const subtotals={};for(const x of items)subtotals[x.sale_id]=(subtotals[x.sale_id]||0)+Number(x.line_total||0);
 const sums=items.reduce((a,x)=>{const line=Number(x.line_total||0),sub=subtotals[x.sale_id]||0,disc=sub>0?Math.max(0,Number(x.discount||0))*(line/sub):0,qty=Number(x.qty_kg||0),cost=(Number(x.cost_kg)>0?Number(x.cost_kg):Number(x.current_purchase_rate||0))*qty;a.revenue+=Math.max(0,line-disc);a.cogs+=cost;return a;},{revenue:0,cogs:0});
 const gross=sums.revenue-sums.cogs,expenseTotal=Number(expenses?.total||0);
 return {from:start,to:end,sales:Number(sales?.total||0),received:Number(sales?.paid||0),purchases:Number(purchases?.total||0),expenses:expenseTotal,revenue:sums.revenue,costOfGoodsSold:sums.cogs,gross,net:gross-expenseTotal};
}

export async function customerBalances(){
 const d=await getDb();
 // Combine customer master, bills and payment names so duplicates are merged.
 // A party with advance payments but no bills must never appear as negative udhaar.
 const [customers,sales,payments]=await Promise.all([
  d.getAllAsync('SELECT id,name,phone FROM customers ORDER BY name'),
  d.getAllAsync(`SELECT customer_name,total FROM sales WHERE TRIM(COALESCE(customer_name,''))<>''`),
  d.getAllAsync(`SELECT customer_name,amount FROM payments WHERE TRIM(COALESCE(customer_name,''))<>''`)
 ]);
 const norm=v=>String(v||'').trim().replace(/\s+/g,' ').toLocaleLowerCase();
 const map=new Map();
 for(const c of customers){const k=norm(c.name);if(!k)continue;if(!map.has(k))map.set(k,{id:c.id,name:String(c.name).trim(),phone:c.phone||'',billed:0,paid:0});else if(!map.get(k).phone&&c.phone)map.get(k).phone=c.phone;}
 for(const x of sales){const k=norm(x.customer_name);if(!k)continue;if(!map.has(k))map.set(k,{id:`name:${k}`,name:String(x.customer_name).trim(),phone:'',billed:0,paid:0});map.get(k).billed+=Number(x.total||0);}
 for(const x of payments){const k=norm(x.customer_name);if(!k)continue;if(!map.has(k))map.set(k,{id:`name:${k}`,name:String(x.customer_name).trim(),phone:'',billed:0,paid:0});map.get(k).paid+=Number(x.amount||0);}
 return [...map.values()].map(x=>({...x,balance:Math.max(0,x.billed-x.paid)})).sort((a,b)=>a.name.localeCompare(b.name));
}

export async function partyProfitBreakdown(){
 const d=await getDb();
 const rows=await d.getAllAsync(`SELECT s.customer_id,s.customer_name,s.discount,si.sale_id,si.quantity_kg,si.quantity_kg_equiv,si.cost_kg,si.line_total,p.purchase_rate current_purchase_rate FROM sales s JOIN sale_items si ON si.sale_id=s.id LEFT JOIN products p ON p.id=si.product_id`);
 const billSub={}; for(const x of rows) billSub[x.sale_id]=(billSub[x.sale_id]||0)+Number(x.line_total||0);
 const grouped={};
 for(const x of rows){
  const key=x.customer_id||`walkin:${x.customer_name||'Walk-in customer'}`,name=x.customer_name||'Walk-in customer';
  const subtotal=billSub[x.sale_id]||0,line=Number(x.line_total||0),discount=subtotal>0?Number(x.discount||0)*(line/subtotal):0;
  const revenue=Math.max(0,line-discount),qty=Number(x.quantity_kg_equiv||x.quantity_kg||0),cost=Number(x.cost_kg)>0?Number(x.cost_kg):Number(x.current_purchase_rate||0);
  if(!grouped[key])grouped[key]={id:x.customer_id||key,name,revenue:0,cost:0,profit:0};
  grouped[key].revenue+=revenue;grouped[key].cost+=cost*qty;
 }
 return Object.values(grouped).map(x=>({...x,profit:x.revenue-x.cost})).sort((a,b)=>b.profit-a.profit);
}
export async function deleteSale(saleId){
 const d=await getDb();
 await d.withTransactionAsync(async()=>{
  const sale=await d.getFirstAsync('SELECT invoice_no FROM sales WHERE id=?',saleId); if(!sale)return;
  const items=await d.getAllAsync('SELECT product_id,COALESCE(NULLIF(quantity_kg_equiv,0),quantity_kg) kg FROM sale_items WHERE sale_id=?',saleId);
  for(const it of items) await d.runAsync('UPDATE products SET stock_kg=stock_kg+?,stock_bags=0 WHERE id=?',Number(it.kg||0),it.product_id);
  await d.runAsync('DELETE FROM stock_movements WHERE note=?',sale.invoice_no);
  await d.runAsync('DELETE FROM payments WHERE note LIKE ?',`%${sale.invoice_no}%`);
  await d.runAsync('DELETE FROM sale_payments WHERE sale_id=?',saleId);
  await d.runAsync('DELETE FROM sale_items WHERE sale_id=?',saleId);
  await d.runAsync('DELETE FROM sales WHERE id=?',saleId);
 });
}


export async function deletePurchase(purchaseId){
 const d=await getDb();
 await d.withTransactionAsync(async()=>{
  const purchase=await d.getFirstAsync('SELECT id,purchase_date FROM purchases WHERE id=?',purchaseId);
  if(!purchase)return;
  const items=await d.getAllAsync('SELECT product_id,COALESCE(NULLIF(quantity_kg_equiv,0),NULLIF(quantity_kg,0),0) AS kg FROM purchase_items WHERE purchase_id=?',purchaseId);
  for(const item of items){
   const current=await d.getFirstAsync('SELECT stock_kg FROM products WHERE id=?',item.product_id);
   if(current){
    const available=Number(current.stock_kg||0),removeQty=Number(item.kg||0);
    if(available+0.0001<removeQty)throw new Error('Is purchase ka kuch stock pehle hi sell/use ho chuka hai. Stock galat na ho isliye purchase delete nahi ki gayi.');
    const next=available-removeQty;
    await d.runAsync('UPDATE products SET stock_kg=?,stock_bags=0 WHERE id=?',next,item.product_id);
   }
   await d.runAsync("DELETE FROM stock_movements WHERE product_id=? AND type='purchase' AND created_at=? AND note='Purchase'",item.product_id,purchase.purchase_date);
  }
  await d.runAsync('DELETE FROM purchase_items WHERE purchase_id=?',purchaseId);
  await d.runAsync('DELETE FROM purchases WHERE id=?',purchaseId);
 });
}

export async function recentPurchases(){return (await getDb()).getAllAsync(`SELECT p.*,pi.product_id,pi.product_name,pi.quantity,pi.unit,pi.rate_kg,pi.quantity_kg_equiv FROM purchases p LEFT JOIN purchase_items pi ON pi.purchase_id=p.id ORDER BY p.purchase_date DESC LIMIT 30`);}
export async function recentExpenses(){return (await getDb()).getAllAsync('SELECT * FROM expenses ORDER BY expense_date DESC LIMIT 30');}

export async function importBackup(input){
 const data=typeof input==='string'?JSON.parse(input):input;
 if(!data||!data.tables||!data.tables.products||!Array.isArray(data.tables.products))throw new Error('Cloud backup format is invalid.');
 const d=await getDb();
 const tables=['products','customers','suppliers','sales','sale_items','purchases','purchase_items','payments','expenses','stock_movements','schema_migrations','sale_payments'];
 await d.withTransactionAsync(async()=>{
  for(const t of [...tables].reverse())await d.runAsync(`DELETE FROM ${t}`);
  for(const t of tables){
   const rows=Array.isArray(data.tables[t])?data.tables[t]:[];
   for(const row of rows){
    const cols=Object.keys(row);
    if(!cols.length)continue;
    const sql=`INSERT OR REPLACE INTO ${t} (${cols.join(',')}) VALUES (${cols.map(()=>'?').join(',')})`;
    await d.runAsync(sql,...cols.map(k=>row[k]===undefined?null:row[k]));
   }
  }
 });
}

export async function exportBackup(){
 const d=await getDb(),tables=['products','customers','suppliers','sales','sale_items','purchases','purchase_items','payments','expenses','stock_movements','schema_migrations','sale_payments'];
 const data={app:'Shri Krishna Shop Manager',version:4,exportedAt:now(),tables:{}};
 for(const t of tables)data.tables[t]=await d.getAllAsync(`SELECT * FROM ${t}`);
 return JSON.stringify(data,null,2);
}
