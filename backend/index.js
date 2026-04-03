require('dotenv').config();
const express = require('express');
const { createClient } = require('@supabase/supabase-js');
const cors = require('cors');

const app = express();
app.use(cors()); 
app.use(express.json());

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

app.get('/api/users', async (req, res) => {
    const { data } = await supabase.from('users').select('*').order('id', { ascending: true });
    res.json(data || []);
});
app.get('/api/products', async (req, res) => {
    const { data } = await supabase.from('products').select('*').order('id', { ascending: true });
    res.json(data || []);
});
app.get('/api/matchings', async (req, res) => {
    const { data } = await supabase.from('matchings').select('*').order('matched_at', { ascending: false });
    res.json(data || []);
});
app.get('/api/open-orders', async (req, res) => {
    const { data } = await supabase.from('orders').select('*').gt('remaining_volume', 0).order('price', { ascending: false });
    res.json(data || []);
});

app.post('/api/users', async (req, res) => {
    const { name } = req.body;
    try {
        const { data: existing, error: searchError } = await supabase.from('users').select('*').eq('name', name).maybeSingle();
        if (searchError) throw searchError;
        if (existing) return res.json(existing);

        const { data: newUser, error } = await supabase.from('users').insert([{ name, email: null }]).select().single();
        if (error) throw error; 
        res.status(201).json(newUser);
    } catch (error) {
        console.error("🔥 Error API Users:", error);
        res.status(400).json({ error: error.message });
    }
});

app.post('/api/products', async (req, res) => {
    const { name } = req.body;
    try {
        const { data: existing, error: searchError } = await supabase.from('products').select('*').eq('name', name).maybeSingle();
        if (searchError) throw searchError;
        if (existing) return res.json(existing);

        const { data: newProd, error } = await supabase.from('products').insert([{ name }]).select().single();
        if (error) throw error;
        res.status(201).json(newProd);
    } catch (error) {
        console.error("🔥 Error API Products:", error);
        res.status(400).json({ error: error.message });
    }
});

app.post('/api/place-order', async (req, res) => {
    const { user_id, product_id, order_type_id, price, volume } = req.body;
    try {
        const { data: newOrder, error: insertError } = await supabase.from('orders')
            .insert([{ user_id, product_id, order_type_id, price, volume, remaining_volume: volume }])
            .select().single();
        if (insertError) throw insertError; 

        const isBuy = order_type_id === 1;
        
        // กรองไม่ให้จับคู่กับออเดอร์ของตัวเอง (No Self-Matching)
        const { data: potentialMatches, error: matchError } = await supabase.from('orders')
            .select('*')
            .eq('product_id', product_id)
            .eq('order_type_id', isBuy ? 2 : 1)
            .gt('remaining_volume', 0)
            .neq('user_id', user_id) 
            .order('price', { ascending: isBuy })
            .order('id', { ascending: true }); 
            
        if (matchError) throw matchError;

        let remain = volume;
        if (potentialMatches) {
            for (let m of potentialMatches) {
                if (remain <= 0) break;
                if (isBuy && price < m.price) break; 
                if (!isBuy && price > m.price) break; 

                const tradeVol = Math.min(remain, m.remaining_volume);
                
                const { error: matchInsertError } = await supabase.from('matchings').insert({
                    seller_user_id: isBuy ? m.user_id : user_id,
                    buyer_user_id: isBuy ? user_id : m.user_id,
                    product_id, price: m.price, volume: tradeVol
                });
                if (matchInsertError) throw matchInsertError;

                const { error: updateOldError } = await supabase.from('orders').update({ remaining_volume: m.remaining_volume - tradeVol }).eq('id', m.id);
                if (updateOldError) throw updateOldError;
                
                remain -= tradeVol;
            }
        }
        
        const { error: updateNewError } = await supabase.from('orders').update({ remaining_volume: remain }).eq('id', newOrder.id);
        if (updateNewError) throw updateNewError;

        res.json({ success: true });
    } catch (error) {
        console.error("🔥 Error Matching Engine:", error); 
        res.status(400).json({ error: error.message });
    }
});

// --- ✅ API ยกเลิกคำสั่งซื้อ/ขาย ---
app.delete('/api/orders/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const { error } = await supabase.from('orders').delete().eq('id', id);
        if (error) throw error;
        res.json({ success: true, message: 'ยกเลิกคำสั่งสำเร็จ' });
    } catch (error) {
        console.error("🔥 Error Cancel Order:", error);
        res.status(400).json({ error: error.message });
    }
});

app.listen(5000, () => console.log('✅ Backend running on port 5000'));