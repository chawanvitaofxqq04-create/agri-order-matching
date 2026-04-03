import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

// --- Default Data (Professional English) ---
const defaultUsers = ['Somchai', 'Manee'];
const defaultProducts = ['Animal Feed Corn', 'Paddy Rice', 'Cassava'];

function App() {
  const [dbUsers, setDbUsers] = useState([]);
  const [dbProducts, setDbProducts] = useState([]);
  const [matches, setMatches] = useState([]);
  const [openOrders, setOpenOrders] = useState([]);

  const [order, setOrder] = useState({ order_type_id: 1, price: '', volume: '' });
  
  const [userInput, setUserInput] = useState(defaultUsers[0]); 
  const [productInput, setProductInput] = useState(defaultProducts[0]); 

  const [isNewUser, setIsNewUser] = useState(false);
  const [isNewProduct, setIsNewProduct] = useState(false);

  const allUserNames = Array.from(new Set([...dbUsers.map(u => u.name), ...defaultUsers]));
  const allProductNames = Array.from(new Set([...dbProducts.map(p => p.name), ...defaultProducts]));

  const fetchData = async () => {
    try {
      const [uRes, pRes, mRes, oRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/users`),
        axios.get(`${API_BASE_URL}/products`),
        axios.get(`${API_BASE_URL}/matchings`),
        axios.get(`${API_BASE_URL}/open-orders`)
      ]);
      setDbUsers(uRes.data);
      setDbProducts(pRes.data);
      setMatches(mRes.data);
      setOpenOrders(oRes.data);
    } catch (err) { console.error("Fetch error:", err); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    if (!userInput || !productInput || !order.price || !order.volume) {
        return alert('Please fill in all required fields.');
    }

    try {
      let finalUserId = dbUsers.find(u => u.name === userInput)?.id;
      if (!finalUserId) {
        const uRes = await axios.post(`${API_BASE_URL}/users`, { name: userInput });
        finalUserId = uRes.data.id;
      }

      let finalProductId = dbProducts.find(p => p.name === productInput)?.id;
      if (!finalProductId) {
        const pRes = await axios.post(`${API_BASE_URL}/products`, { name: productInput });
        finalProductId = pRes.data.id;
      }

      await axios.post(`${API_BASE_URL}/place-order`, { ...order, user_id: finalUserId, product_id: finalProductId });
      
      setOrder({ ...order, price: '', volume: '' });
      setIsNewUser(false);
      setIsNewProduct(false);
      fetchData(); 
    } catch (err) { 
      const errorMsg = err.response?.data?.error || err.response?.data?.message || err.message;
      alert('System Notification: ' + errorMsg);
    }
  };

  const handleCancelOrder = async (orderId) => {
    const isConfirm = window.confirm('Are you sure you want to cancel this order?');
    if (!isConfirm) return;

    try {
      await axios.delete(`${API_BASE_URL}/orders/${orderId}`);
      fetchData();
    } catch (err) {
      const errorMsg = err.response?.data?.error || err.response?.data?.message || err.message;
      alert('System Notification: ' + errorMsg);
      console.error("Error Details:", err);
    }
  };

  const currentProductId = dbProducts.find(p => p.name === productInput)?.id || null;

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.mainTitle}>
          {productInput ? `${productInput} Exchange` : "Smart Commodity Exchange"}
        </h1>
        <div style={styles.badge}>Real-time Matching Engine Architecture</div>
      </header>

      <div style={styles.mainLayout}>
        
        {/* --- Column 1: Order Entry --- */}
        <div style={styles.card}>
          <h2 style={styles.cardTitle}>Place New Order</h2>
          <form onSubmit={handleSubmitOrder}>
            
            <div style={styles.inputGroup}>
              <label style={styles.label}>User</label>
              <select 
                style={styles.input} 
                value={isNewUser ? 'NEW' : userInput} 
                onChange={e => {
                  if (e.target.value === 'NEW') { setIsNewUser(true); setUserInput(''); } 
                  else { setIsNewUser(false); setUserInput(e.target.value); }
                }}
              >
                {allUserNames.map(name => <option key={name} value={name}>{name}</option>)}
                <option value="NEW">+ Create New User...</option>
              </select>
              
              {isNewUser && (
                <input 
                  style={styles.activeInput} 
                  placeholder="Enter new username..." 
                  value={userInput} 
                  onChange={e => setUserInput(e.target.value)} 
                  autoFocus 
                />
              )}
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Select Product</label>
              <select 
                style={styles.input} 
                value={isNewProduct ? 'NEW' : productInput} 
                onChange={e => {
                  if (e.target.value === 'NEW') { setIsNewProduct(true); setProductInput(''); } 
                  else { setIsNewProduct(false); setProductInput(e.target.value); }
                }}
              >
                {allProductNames.map(name => <option key={name} value={name}>{name}</option>)}
                <option value="NEW">+ Add New Product...</option>
              </select>

              {isNewProduct && (
                <input 
                  style={styles.activeInput} 
                  placeholder="Enter product name..." 
                  value={productInput} 
                  onChange={e => setProductInput(e.target.value)} 
                  autoFocus 
                />
              )}
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Order Type</label>
              <div style={styles.toggleGroup}>
                <button type="button" onClick={() => setOrder({...order, order_type_id: 1})} style={order.order_type_id === 1 ? styles.tabBuy : styles.tab}>Buy</button>
                <button type="button" onClick={() => setOrder({...order, order_type_id: 2})} style={order.order_type_id === 2 ? styles.tabSell : styles.tab}>Sell</button>
              </div>
            </div>
            
            <input style={styles.input} type="number" step="0.01" placeholder="Price per Unit ($)" value={order.price} onChange={e => setOrder({...order, price: e.target.value})} />
            <input style={styles.input} type="number" step="0.1" placeholder="Quantity (kg)" value={order.volume} onChange={e => setOrder({...order, volume: e.target.value})} />
            <button style={order.order_type_id === 1 ? styles.btnGreen : styles.btnRed}>Submit Order</button>
          </form>
        </div>

        {/* --- Column 2: Order Book --- */}
        <div style={styles.card}>
          <h2 style={styles.cardTitle}>Order Book</h2>
          <div style={styles.orderBookContainer}>
            
            {/* Bids */}
            <div style={styles.bookSide}>
              <h4 style={{color: '#10b981', marginTop:0, fontSize: '0.9rem', marginBottom: '15px'}}>Bids (Buy)</h4>
              {openOrders
                .filter(o => o.product_id === currentProductId && o.order_type_id === 1)
                .sort((a, b) => b.price !== a.price ? b.price - a.price : a.id - b.id)
                .map(o => {
                const user = dbUsers.find(u => u.id === o.user_id);
                const prod = dbProducts.find(p => p.id === o.product_id);
                return (
                  <div key={o.id} style={styles.rowList}>
                    <div style={{display: 'flex', flexDirection: 'column'}}>
                      <span style={{color: '#334155'}}>{user?.name || 'Unknown'}</span>
                      <span style={{color: '#94a3b8', fontSize: '0.75rem'}}>{prod?.name || '-'}</span>
                    </div>
                    <div style={{display: 'flex', alignItems: 'center', gap: '10px'}}>
                      <div style={{textAlign: 'right'}}>
                        <div style={{fontWeight: 'bold', color: '#10b981'}}>${Number(o.price).toFixed(2)}</div>
                        <div style={{fontSize: '0.8rem', color: '#64748b'}}>{Number(o.remaining_volume).toFixed(1)} kg</div>
                      </div>
                      <button onClick={() => handleCancelOrder(o.id)} style={styles.cancelBtn} title="Cancel Order">Cancel</button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Asks */}
            <div style={styles.bookSide}>
              <h4 style={{color: '#ef4444', marginTop:0, fontSize: '0.9rem', marginBottom: '15px', textAlign: 'right'}}>Asks (Sell)</h4>
              {openOrders
                .filter(o => o.product_id === currentProductId && o.order_type_id === 2)
                .sort((a, b) => a.price !== b.price ? a.price - b.price : a.id - b.id)
                .map(o => {
                const user = dbUsers.find(u => u.id === o.user_id);
                const prod = dbProducts.find(p => p.id === o.product_id);
                return (
                  <div key={o.id} style={styles.rowList}>
                    <div style={{display: 'flex', flexDirection: 'column'}}>
                      <span style={{color: '#334155'}}>{user?.name || 'Unknown'}</span>
                      <span style={{color: '#94a3b8', fontSize: '0.75rem'}}>{prod?.name || '-'}</span>
                    </div>
                    <div style={{display: 'flex', alignItems: 'center', gap: '10px'}}>
                      <div style={{textAlign: 'right'}}>
                        <div style={{fontWeight: 'bold', color: '#ef4444'}}>${Number(o.price).toFixed(2)}</div>
                        <div style={{fontSize: '0.8rem', color: '#64748b'}}>{Number(o.remaining_volume).toFixed(1)} kg</div>
                      </div>
                      <button onClick={() => handleCancelOrder(o.id)} style={styles.cancelBtn} title="Cancel Order">Cancel</button>
                    </div>
                  </div>
                );
              })}
            </div>

          </div>
        </div>

        {/* --- Column 3: Trade History --- */}
        <div style={styles.card}>
          <h2 style={{...styles.cardTitle, borderLeftColor: '#10b981'}}>Trade History</h2>
          <div style={{maxHeight:'500px', overflowY:'auto'}}>
            <table style={styles.table}>
              <thead>
                <tr style={{color:'#64748b', fontSize:'0.85rem', borderBottom: '2px solid #f1f5f9'}}>
                  <th style={{padding:'10px 5px', textAlign:'center'}}>No.</th>
                  <th style={{textAlign:'left'}}>Product</th>
                  <th style={{textAlign:'left'}}>Counterparty (S | B)</th>
                  <th style={{textAlign:'center'}}>Price ($)</th>
                  <th style={{textAlign:'right'}}>Qty</th>
                  <th style={{textAlign:'center'}}>Time</th>
                </tr>
              </thead>
              <tbody>
                {matches.filter(m => m.product_id === currentProductId).map((m, index) => {
                  const seller = dbUsers.find(u => u.id === m.seller_user_id);
                  const buyer = dbUsers.find(u => u.id === m.buyer_user_id);
                  const prod = dbProducts.find(p => p.id === m.product_id);
                  const time = new Date(m.matched_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
                  
                  return (
                    <tr key={m.matching_id} style={{borderBottom:'1px solid #f8fafc', fontSize: '0.9rem'}}>
                      <td style={{padding:'12px 5px', textAlign:'center'}}>{index + 1}</td>
                      <td style={{color: '#1e293b', fontWeight: '500'}}>{prod?.name || '-'}</td>
                      <td style={{color: '#64748b'}}>{seller?.name || '-'} | {buyer?.name || '-'}</td>
                      <td style={{textAlign:'center', fontWeight:'600'}}>${Number(m.price).toFixed(2)}</td>
                      <td style={{textAlign:'right'}}>{Number(m.volume).toFixed(1)} kg</td>
                      <td style={{textAlign:'center', color: '#94a3b8'}}>{time}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}

// --- CSS ---
const styles = {
  container: { padding: '20px', background: '#f1f5f9', minHeight: '100vh', fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif" },
  header: { textAlign: 'center', marginBottom: '30px' },
  mainTitle: { fontSize: '2.2rem', color: '#1e293b', margin: 0, fontWeight: '700' },
  badge: { display: 'inline-block', padding: '6px 16px', background: '#cbd5e1', borderRadius: '20px', fontSize: '0.85rem', marginTop: '10px', color: '#334155', fontWeight: '500' },
  mainLayout: { display: 'grid', gridTemplateColumns: '280px 1fr 1.3fr', gap: '20px', maxWidth: '1500px', margin: '0 auto', alignItems: 'start' },
  card: { background: '#fff', padding: '24px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' },
  cardTitle: { fontSize: '1.2rem', color: '#1e293b', borderLeft: '4px solid #3b82f6', paddingLeft: '12px', marginTop: 0, marginBottom: '24px', fontWeight: '600' },
  inputGroup: { marginBottom: '16px' },
  label: { display: 'block', fontSize: '0.85rem', color: '#475569', marginBottom: '6px', fontWeight: '500' },
  input: { width: '100%', padding: '10px 12px', marginBottom: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box', fontSize: '0.9rem', outline: 'none' },
  activeInput: { width: '100%', padding: '10px 12px', marginBottom: '8px', borderRadius: '6px', border: '1px solid #3b82f6', background: '#eff6ff', boxSizing: 'border-box', fontSize: '0.9rem', outline: 'none' },
  toggleGroup: { display: 'flex', gap: '8px' },
  tab: { flex: 1, padding: '10px', border: '1px solid #cbd5e1', borderRadius: '6px', background: '#f8fafc', cursor: 'pointer', fontSize: '0.9rem', color: '#475569', fontWeight: '500' },
  tabBuy: { flex: 1, padding: '10px', border: 'none', borderRadius: '6px', background: '#10b981', color: '#fff', fontSize: '0.9rem', fontWeight: '600' },
  tabSell: { flex: 1, padding: '10px', border: 'none', borderRadius: '6px', background: '#ef4444', color: '#fff', fontSize: '0.9rem', fontWeight: '600' },
  btnGreen: { width: '100%', padding: '12px', background: '#10b981', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: '600', cursor: 'pointer', marginTop: '16px', fontSize: '1rem' },
  btnRed: { width: '100%', padding: '12px', background: '#ef4444', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: '600', cursor: 'pointer', marginTop: '16px', fontSize: '1rem' },
  orderBookContainer: { display: 'flex', gap: '30px' },
  bookSide: { flex: 1 }, 
  rowList: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #f1f5f9', fontSize: '0.9rem' },
  cancelBtn: { background: 'transparent', border: '1px solid #ef4444', color: '#ef4444', borderRadius: '4px', padding: '4px 8px', fontSize: '0.75rem', cursor: 'pointer', transition: 'background 0.2s', fontWeight: '500' },
  table: { width: '100%', borderCollapse: 'collapse' }
};

export default App;