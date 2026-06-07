import { useState, useRef } from 'react';

// Key comes from Vercel environment variable — never hardcoded
const GEMINI_KEY = import.meta.env.VITE_GEMINI_KEY || '';

const CATALOG = [
  { id: 'Aaand Bhat-500g',       name: 'Fresh Aaand Bhat',   price: 180, unit: '500g',    emoji: '🍗' },
  { id: 'eggs-6',                 name: 'Farm Eggs',           price: 65,  unit: '6 pcs',  emoji: '🥚' },
  { id: 'Artificial paneer-200g', name: 'Artifical Paneer',    price: 85,  unit: '200g',   emoji: '🧀' },
  { id: 'toor-dal-500g',          name: 'Toor Dal',            price: 80,  unit: '500g',   emoji: '🫘' },
  { id: 'rajma-500g',             name: 'Rajma',               price: 75,  unit: '500g',   emoji: '🫘' },
  { id: 'tmaatttrrr-500g',        name: 'tmaatttrrr',          price: 25,  unit: '500g',   emoji: '🍅' },
  { id: 'onion-1kg',              name: 'Onions',              price: 30,  unit: '1 kg',   emoji: '🧅' },
  { id: 'potato-1kg',             name: 'Potatoes',            price: 35,  unit: '1 kg',   emoji: '🥔' },
  { id: 'garlic-100g',            name: 'Garlic',              price: 25,  unit: '100g',   emoji: '🧄' },
  { id: 'ginger-100g',            name: 'Ginger',              price: 20,  unit: '100g',   emoji: '🫚' },
  { id: 'spinach-250g',           name: 'Fresh Spinach',       price: 25,  unit: '250g',   emoji: '🥬' },
  { id: 'capsicum-250g',          name: 'Capsicum',            price: 40,  unit: '250g',   emoji: '🫑' },
  { id: 'cauliflower',            name: 'Cauliflower',         price: 35,  unit: '1 pc',   emoji: '🥦' },
  { id: 'peas-500g',              name: 'Green Peas',          price: 45,  unit: '500g',   emoji: '🫛' },
  { id: 'carrot-500g',            name: 'Carrots',             price: 30,  unit: '500g',   emoji: '🥕' },
  { id: 'green-chilli-50g',       name: 'Green Chillies',      price: 15,  unit: '50g',    emoji: '🌶️' },
  { id: 'lemon-6',                name: 'Lemons',              price: 25,  unit: '6 pcs',  emoji: '🍋' },
  { id: 'coriander-bunch',        name: 'Fresh Coriander',     price: 15,  unit: '1 bunch',emoji: '🌿' },
  { id: 'milk-500ml',             name: 'Full Cream Milk',     price: 30,  unit: '500ml',  emoji: '🥛' },
  { id: 'cream-200ml',            name: 'Fresh Cream',         price: 55,  unit: '200ml',  emoji: '🫙' },
  { id: 'butter-100g',            name: 'Amul Butter',         price: 55,  unit: '100g',   emoji: '🧈' },
  { id: 'yogurt-400g',            name: 'Curd / Yogurt',       price: 40,  unit: '400g',   emoji: '🥛' },
  { id: 'rice-1kg',               name: 'Basmati Rice',        price: 120, unit: '1 kg',   emoji: '🌾' },
  { id: 'atta-1kg',               name: 'Wheat Flour (Atta)',  price: 65,  unit: '1 kg',   emoji: '🌾' },
  { id: 'bread',                  name: 'Whole Wheat Bread',   price: 45,  unit: '1 loaf', emoji: '🍞' },
  { id: 'oil-1l',                 name: 'Sunflower Oil',       price: 150, unit: '1 L',    emoji: '🫙' },
  { id: 'ghee-200g',              name: 'Pure Ghee',           price: 180, unit: '200g',   emoji: '🫙' },
  { id: 'turmeric-100g',          name: 'Turmeric Powder',     price: 35,  unit: '100g',   emoji: '🟡' },
  { id: 'cumin-100g',             name: 'Cumin Seeds',         price: 40,  unit: '100g',   emoji: '🌿' },
  { id: 'coriander-pwd-100g',     name: 'Coriander Powder',    price: 35,  unit: '100g',   emoji: '🌿' },
  { id: 'garam-masala-50g',       name: 'Garam Masala',        price: 45,  unit: '50g',    emoji: '🌶️' },
  { id: 'chilli-pwd-100g',        name: 'Red Chilli Powder',   price: 40,  unit: '100g',   emoji: '🌶️' },
  { id: 'kasuri-methi-50g',       name: 'Kasuri Methi',        price: 30,  unit: '50g',    emoji: '🌿' },
  { id: 'mustard-seeds-100g',     name: 'Mustard Seeds',       price: 30,  unit: '100g',   emoji: '🌿' },
  { id: 'cardamom-50g',           name: 'Cardamom (Elaichi)',  price: 60,  unit: '50g',    emoji: '🌿' },
  { id: 'bay-leaves',             name: 'Bay Leaves',          price: 20,  unit: '10g',    emoji: '🌿' },
  { id: 'salt-1kg',               name: 'Iodized Salt',        price: 25,  unit: '1 kg',   emoji: '🧂' },
  { id: 'sugar-1kg',              name: 'Sugar',               price: 45,  unit: '1 kg',   emoji: '🍚' },
  { id: 'tomato-puree-200g',      name: 'Tomato Puree',        price: 35,  unit: '200g',   emoji: '🍅' },
  { id: 'coconut-milk-200ml',     name: 'Coconut Milk',        price: 65,  unit: '200ml',  emoji: '🥥' },
];
const CAT_STR = CATALOG.map(p => `${p.name}[${p.id}] ₹${p.price}/${p.unit}`).join(', ');

// ─── AI LAYER (Gemini only — no Claude) ───────────
const stripJson = (raw: string) => {
  const c = raw.replace(/```json\s*/gi,'').replace(/```\s*/g,'').trim();
  return JSON.parse(c.slice(c.indexOf('{'), c.lastIndexOf('}')+1));
};

const callGemini = async (prompt: string) => {
  const r = await fetch(
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent',
    { method:'POST', headers:{'Content-Type':'application/json','x-goog-api-key':GEMINI_KEY},
      body:JSON.stringify({ contents:[{parts:[{text:prompt}]}] }) }
  );
  const d = await r.json();
  if (d.error) throw new Error(d.error.message);
  return d.candidates[0].content.parts[0].text;
};

const callAI = async (prompt: string, setModel: (m:string)=>void) => {
  const t = await callGemini(prompt);
  setModel('gemini');
  return t;
};

const callVision = async (base64:string, mime:string, textPrompt:string, setModel:(m:string)=>void) => {
  const r = await fetch(
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent',
    { method:'POST', headers:{'Content-Type':'application/json','x-goog-api-key':GEMINI_KEY},
      body:JSON.stringify({ contents:[{parts:[{inline_data:{mime_type:mime,data:base64}},{text:textPrompt}]}] }) }
  );
  const d = await r.json();
  if (d.error) throw new Error(d.error.message);
  setModel('gemini');
  return d.candidates[0].content.parts[0].text;
};

// ─── PROMPTS ──────────────────────────────────────
const P_GUESTS = (guests:string, budget:string, cuisine:string, restrictions:string) => `
You are a grocery AI for BlinkShit India (10-minute delivery).
Situation: ${guests} guests coming tomorrow for a meal.
Budget: ₹${budget} total. Cuisine: ${cuisine}. Restrictions: ${restrictions||'None'}.
Plan the full dinner: starter, main course, dessert. Map ingredients to catalog: ${CAT_STR}
Return ONLY valid JSON:
{"menu":{"starter":["dish1"],"main":["main dish","rice/bread","side"],"dessert":["dessert"]},
"grocery_list":[{"product_id":"id","product_name":"name","quantity_needed":"500g","price":180,"emoji":"🍗","for_dish":"Butter Aaand Bhat"}],
"total_cost":1800,"hosting_tip":"one practical tip"}
10-14 items. Keep total_cost <= ₹${budget}.`;

const P_FRIDGE = `You are analyzing a fridge/pantry photo for a grocery app in India.
Look at ALL visible ingredients carefully. Suggest 3 Indian dishes with these ingredients.
Identify missing items from: ${CAT_STR}
Return ONLY valid JSON:
{"identified_ingredients":["onion","tmaatttrrr","milk"],"dishes":[{"name":"Dal Tadka","cook_time":"25 mins","difficulty":"Easy","match_percent":80,"already_have":["onion","tmaatttrrr"],"missing":[{"ingredient":"toor dal","quantity":"200g","product_id":"toor-dal-500g","product_name":"Toor Dal","price":80,"emoji":"🫘"}]}]}
Max 4 missing items per dish. Order by match_percent descending.`;

const P_YOUTUBE = (title:string, dishName:string) => `
You are a recipe AI for BlinkShit India.
Recipe video: "${title}" ${dishName?`(Dish: "${dishName}")`:''}
1. Extract all ingredients with quantities (for 3-4 people)
2. Write step-by-step recipe summary based on how this dish is typically cooked
Map ingredients to: ${CAT_STR}
Return ONLY valid JSON:
{"dish":"dish name","servings":4,"cook_time":"45 mins","difficulty":"Medium","chef_tip":"one key technique for this recipe",
"recipe_steps":[{"step":1,"title":"Step title","instruction":"Clear instruction","duration":"10 mins"}],
"ingredients":[{"ingredient":"name","quantity":"amount","product_id":"catalog_id","product_name":"Catalog Name","price":80,"emoji":"🫘","note":""}]}
5-7 recipe steps. 6-10 ingredients.`;

const P_HOSTEL = (want:string, budget:string, equipment:string[], priority:string) => `
You are a hostel cooking AI for Indian engineering students using BlinkShit.
Student wants: "${want||'any good meal'}"
Budget: Rs.${budget} per person. Equipment: ${equipment.join(', ')}. Priority: ${priority}
Generate 3 meal options. ALL must be cookable with ONLY: ${equipment.join(', ')}.
Map ingredients to: ${CAT_STR}
Return ONLY valid JSON:
{"options":[
{"label":"Budget Pick","emoji":"💰","tagline":"Max food, min spend","dish":"Egg Bhurji + Bread","cost_per_person":65,"protein_g":22,"cook_time":"10 mins","difficulty":"Easy","why_good":"One reason this works for hostel life","ingredients":[{"ingredient":"eggs","quantity":"3","product_id":"eggs-6","product_name":"Farm Eggs","price":65,"emoji":"🥚","note":""}],"quick_steps":["Step 1","Step 2","Step 3"]},
{"label":"Balanced Pick","emoji":"⚖️","tagline":"Best taste for the money","dish":"...","cost_per_person":110,"protein_g":28,"cook_time":"15 mins","difficulty":"Easy","why_good":"...","ingredients":[],"quick_steps":[]},
{"label":"${priority==='protein'?'Protein Beast':'Treat Yourself'}","emoji":"${priority==='protein'?'💪':'🍜'}","tagline":"${priority==='protein'?'Max protein per rupee':'Go a little crazy today'}","dish":"...","cost_per_person":160,"protein_g":38,"cook_time":"20 mins","difficulty":"Medium","why_good":"...","ingredients":[],"quick_steps":[]}]}`;

const P_KIRANA = (total:number, items:string) => `
You are a cost comparison AI. Calculate the REAL total cost of buying from kirana store vs BlinkShit in Roorkee, Uttarakhand, India.
BlinkShit cart total: Rs.${total}. Items: ${items}
Use ACTUAL Roorkee rates:
- Typical kirana distance in Roorkee: 300-600m (small town density)
- Auto/rickshaw: Rs.25 minimum + Rs.12/km (Roorkee local rates 2026)
- Petrol: Rs.106/litre, two-wheeler ~40km/litre = Rs.2.65/km one way (multiply x2 for round trip)
- Walking speed: 4.5 km/h average
- IIT student time value: Rs.90/hour (opportunity cost)
- Kirana availability: 68% chance all items available for a mixed groceries cart
- BlinkShit platform fee: Rs.15
Return ONLY valid JSON:
{"area":"Roorkee","estimated_kirana_distance_m":420,
"blinkit":{"delivery_fee":15,"time_mins":10,"availability_percent":96,"total_cost":${total+15}},
"kirana_walking":{"travel_time_mins":19,"time_cost_rs":28,"fuel_cost_rs":0,"total_extra_cost_rs":28,"total_effective_cost_rs":${total+13}},
"kirana_two_wheeler":{"travel_time_mins":8,"time_cost_rs":12,"fuel_cost_rs":3,"total_extra_cost_rs":15,"total_effective_cost_rs":${total}},
"kirana_auto":{"travel_time_mins":5,"time_cost_rs":8,"auto_fare_rs":55,"total_extra_cost_rs":63,"total_effective_cost_rs":${total+48}},
"kirana_price_advantage_rs":-15,
"verdict":"Honest one-liner comparing all 3 modes for this specific cart in Roorkee",
"winner":"blinkit OR kirana_two_wheeler OR kirana_walking",
"winner_reason":"One line — why this mode wins"}`;

// ─── SHARED COMPONENTS ────────────────────────────
const G = '#0C831F';

const Spinner = ({msg='AI is thinking...'}) => (
  <div style={{textAlign:'center',padding:'32px 16px'}}>
    <div style={{width:36,height:36,border:'3px solid #eee',borderTop:`3px solid ${G}`,borderRadius:'50%',margin:'0 auto 12px',animation:'spin 0.7s linear infinite'}}/>
    <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    <p style={{color:'#666',fontSize:14,margin:0}}>{msg}</p>
  </div>
);

const ModelBadge = ({model}:{model:string|null}) => !model ? null : (
  <span style={{fontSize:11,fontWeight:700,padding:'2px 8px',borderRadius:10,background:'#fff3e0',color:'#e65100'}}>🔄 Gemini</span>
);

const AddBtn = ({item,cart,setCart}:any) => {
  const found = cart.find((c:any)=>c.id===item.product_id);
  if (!found) return (
    <button onClick={()=>setCart((c:any[])=>[...c,{id:item.product_id,name:item.product_name,price:item.price,emoji:item.emoji||'🛒',qty:1}])}
      style={{border:`1.5px solid ${G}`,color:G,background:'#fff',borderRadius:6,padding:'5px 14px',fontWeight:700,fontSize:12,cursor:'pointer'}}>ADD</button>
  );
  return (
    <div style={{display:'flex',alignItems:'center',gap:8,background:'#f5f5f5',borderRadius:6,padding:'4px 8px'}}>
      <button onClick={()=>setCart((c:any[])=>c.map((x:any)=>x.id===item.product_id?{...x,qty:x.qty-1}:x).filter((x:any)=>x.qty>0))}
        style={{background:G,color:'#fff',border:'none',borderRadius:4,width:20,height:20,fontSize:14,cursor:'pointer',lineHeight:'1'}}>−</button>
      <span style={{fontWeight:700,minWidth:16,textAlign:'center'}}>{found.qty}</span>
      <button onClick={()=>setCart((c:any[])=>c.map((x:any)=>x.id===item.product_id?{...x,qty:x.qty+1}:x))}
        style={{background:G,color:'#fff',border:'none',borderRadius:4,width:20,height:20,fontSize:14,cursor:'pointer',lineHeight:'1'}}>+</button>
    </div>
  );
};

const IngredientRow = ({item,cart,setCart}:any) => (
  <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'10px 0',borderBottom:'1px solid #f0f0f0'}}>
    <div style={{display:'flex',gap:10,alignItems:'center',flex:1}}>
      <span style={{fontSize:22}}>{item.emoji||CATALOG.find(c=>c.id===item.product_id)?.emoji||'🛒'}</span>
      <div>
        <p style={{margin:0,fontWeight:600,fontSize:14}}>{item.product_name}</p>
        <p style={{margin:0,fontSize:12,color:'#888'}}>{item.quantity_needed||item.quantity} · ₹{item.price}</p>
        {item.note&&<p style={{margin:0,fontSize:11,color:'#f39c12'}}>⚠ {item.note}</p>}
        {item.for_dish&&<p style={{margin:0,fontSize:11,color:'#888'}}>for {item.for_dish}</p>}
      </div>
    </div>
    <AddBtn item={item} cart={cart} setCart={setCart}/>
  </div>
);

const AddAllBtn = ({items,cart,setCart,label='Add All to Cart 🛒'}:any) => (
  <button onClick={()=>items.forEach((item:any)=>{
    if(!cart.find((c:any)=>c.id===item.product_id))
      setCart((c:any[])=>[...c,{id:item.product_id,name:item.product_name,price:item.price,emoji:item.emoji||'🛒',qty:1}]);
  })} style={{background:G,color:'#fff',border:'none',borderRadius:8,padding:'13px 20px',fontWeight:700,fontSize:14,cursor:'pointer',width:'100%',marginTop:14}}>
    {label}
  </button>
);

// ─── HOME ─────────────────────────────────────────
const HomeScreen = ({setScreen,cart,setCart}:any) => (
  <div>
    <div style={{background:'#fff',margin:'10px 12px',borderRadius:12,border:`2px solid ${G}`,padding:18,cursor:'pointer'}} onClick={()=>setScreen('assistant')}>
      <p style={{margin:'0 0 4px',fontWeight:800,fontSize:17,color:G}}>🤖 Try AI Assistant</p>
      <p style={{margin:0,fontSize:13,color:'#555'}}>Do not use your brain bro, use AI<br/>Describe your situation — AI handles the rest.</p>
      <p style={{margin:'10px 0 0',fontSize:13,fontWeight:700,color:G}}>Open AI Assistant →</p>
    </div>
    <div style={{padding:'4px 12px 12px'}}>
      <p style={{fontWeight:700,fontSize:15,margin:'8px 0 10px'}}>Bta Kya Khaaega</p>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>
        {CATALOG.slice(0,6).map(p=>{
          const inCart = cart.find((x:any)=>x.id===p.id);
          return (
            <div key={p.id} style={{background:'#fff',borderRadius:10,padding:12,boxShadow:'0 1px 3px rgba(0,0,0,0.07)'}}>
              <div style={{fontSize:32,textAlign:'center',marginBottom:6}}>{p.emoji}</div>
              <p style={{margin:'0 0 2px',fontWeight:600,fontSize:13}}>{p.name}</p>
              <p style={{margin:'0 0 8px',fontSize:11,color:'#888'}}>{p.unit}</p>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                <span style={{fontWeight:700}}>₹{p.price}</span>
                {inCart?(
                  <div style={{display:'flex',alignItems:'center',gap:6,background:'#f5f5f5',borderRadius:6,padding:'3px 8px'}}>
                    <button onClick={()=>setCart((c:any[])=>c.map((x:any)=>x.id===p.id?{...x,qty:x.qty-1}:x).filter((x:any)=>x.qty>0))}
                      style={{background:G,color:'#fff',border:'none',borderRadius:3,width:18,height:18,fontSize:13,cursor:'pointer',lineHeight:'1'}}>−</button>
                    <span style={{fontWeight:700,fontSize:13}}>{inCart.qty}</span>
                    <button onClick={()=>setCart((c:any[])=>c.map((x:any)=>x.id===p.id?{...x,qty:x.qty+1}:x))}
                      style={{background:G,color:'#fff',border:'none',borderRadius:3,width:18,height:18,fontSize:13,cursor:'pointer',lineHeight:'1'}}>+</button>
                  </div>
                ):(
                  <button onClick={()=>setCart((c:any[])=>[...c,{id:p.id,name:p.name,price:p.price,emoji:p.emoji,qty:1}])}
                    style={{background:G,color:'#fff',border:'none',borderRadius:5,padding:'4px 10px',fontSize:12,fontWeight:700,cursor:'pointer'}}>+</button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  </div>
);

// ─── ASSISTANT HUB ────────────────────────────────
const AssistantHub = ({setScreen}:any) => {
  const cards = [
    {id:'guests',emoji:'🎉',title:'Guests Coming Tomorrow',desc:'Set guest count, budget & cuisine. AI plans the full menu and builds your grocery cart.',tag:'⭐ Start Here'},
    {id:'fridge',emoji:'📸',title:'Fridge kholke photo bhej',desc:'Take a photo of your fridge. AI spots what you have and suggests dishes with missing items.',tag:'Multimodal AI'},
    {id:'youtube',emoji:'🎬',title:'YouTube Wala Recipe',desc:'Paste any YouTube recipe link. AI pulls all ingredients, maps them to Blinkit, and gives you step-by-step cooking instructions.',tag:'🔥 New'},
    {id:'hostel',emoji:'🏠',title:'Hostel Jugaad Mode',desc:'Limited equipment? Tight budget? AI gives 3 options ranked by cost, protein, and cook time.',tag:'🎓 For Students'},
  ];
  return (
    <div style={{padding:'12px 12px 0'}}>
      <p style={{fontWeight:800,fontSize:18,margin:'0 0 4px'}}>AI Assistant</p>
      <p style={{fontSize:13,color:'#666',margin:'0 0 14px'}}>Tell AI your situation — it handles the groceries.</p>
      {cards.map(c=>(
        <div key={c.id} onClick={()=>setScreen(c.id)}
          style={{background:'#fff',borderRadius:12,padding:16,marginBottom:10,borderLeft:`4px solid ${G}`,cursor:'pointer',boxShadow:'0 1px 4px rgba(0,0,0,0.07)'}}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start'}}>
            <div style={{display:'flex',gap:12,alignItems:'flex-start',flex:1}}>
              <span style={{fontSize:36}}>{c.emoji}</span>
              <div>
                <p style={{margin:'0 0 4px',fontWeight:700,fontSize:15}}>{c.title}</p>
                <p style={{margin:'0 0 8px',fontSize:13,color:'#555',lineHeight:1.4}}>{c.desc}</p>
                <span style={{background:'#E8F5E9',color:G,borderRadius:20,padding:'3px 10px',fontSize:12,fontWeight:600}}>{c.tag}</span>
              </div>
            </div>
            <span style={{fontSize:20,color:'#ccc',marginLeft:8}}>›</span>
          </div>
        </div>
      ))}
    </div>
  );
};

// ─── GUESTS SCREEN ────────────────────────────────
const GuestsScreen = ({cart,setCart}:any) => {
  const [guests,setGuests] = useState('5');
  const [budget,setBudget] = useState('2000');
  const [cuisine,setCuisine] = useState('North Indian');
  const [restrictions,setRestrictions] = useState('');
  const [result,setResult] = useState<any>(null);
  const [loading,setLoading] = useState(false);
  const [model,setModel] = useState<string|null>(null);
  const [error,setError] = useState('');
  const cuisines = ['North Indian','South Indian','Biryani & Kebabs','Gujarati','No preference'];
  const run = async () => {
    setLoading(true); setResult(null); setError('');
    try { const raw = await callAI(P_GUESTS(guests,budget,cuisine,restrictions),setModel); setResult(stripJson(raw)); }
    catch(e:any) { setError('Something went wrong. Try again.'); }
    setLoading(false);
  };
  const allItems = result?.grocery_list||[];
  const total = allItems.reduce((s:number,i:any)=>s+i.price,0);
  return (
    <div style={{padding:'0 0 16px'}}>
      <div style={{background:'#fff',margin:'10px 12px',borderRadius:12,padding:16}}>
        <p style={{fontWeight:800,fontSize:16,margin:'0 0 14px'}}>🎉 Guests Coming Tomorrow</p>
        <p style={{fontSize:13,fontWeight:600,color:'#444',margin:'0 0 6px'}}>How many guests?</p>
        <div style={{display:'flex',gap:8,marginBottom:14,flexWrap:'wrap'}}>
          {['2','5','8','10','15','20'].map(n=>(
            <button key={n} onClick={()=>setGuests(n)} style={{background:guests===n?G:'#f5f5f5',color:guests===n?'#fff':'#333',border:'none',borderRadius:8,padding:'8px 14px',fontWeight:700,cursor:'pointer'}}>{n}</button>
          ))}
        </div>
        <p style={{fontSize:13,fontWeight:600,color:'#444',margin:'0 0 6px'}}>Cuisine</p>
        <div style={{display:'flex',gap:6,marginBottom:14,flexWrap:'wrap'}}>
          {cuisines.map(c=>(
            <span key={c} onClick={()=>setCuisine(c)} style={{background:cuisine===c?G:'#f5f5f5',color:cuisine===c?'#fff':'#444',borderRadius:20,padding:'6px 12px',fontSize:12,fontWeight:600,cursor:'pointer'}}>{c}</span>
          ))}
        </div>
        <p style={{fontSize:13,fontWeight:600,color:'#444',margin:'0 0 6px'}}>Total Budget (₹)</p>
        <input type="number" value={budget} onChange={e=>setBudget(e.target.value)} style={{width:'100%',border:'1.5px solid #ddd',borderRadius:8,padding:'10px 14px',fontSize:14,outline:'none',boxSizing:'border-box',marginBottom:14}}/>
        <p style={{fontSize:13,fontWeight:600,color:'#444',margin:'0 0 6px'}}>Dietary restrictions?</p>
        <input value={restrictions} onChange={e=>setRestrictions(e.target.value)} placeholder="e.g. vegetarian, no pork, nut allergy..."
          style={{width:'100%',border:'1.5px solid #ddd',borderRadius:8,padding:'10px 14px',fontSize:14,outline:'none',boxSizing:'border-box',marginBottom:14}}/>
        <button onClick={run} style={{background:G,color:'#fff',border:'none',borderRadius:8,padding:'13px 20px',fontWeight:700,fontSize:14,cursor:'pointer',width:'100%'}}>🤖 Plan My Dinner Party</button>
      </div>
      {loading&&<Spinner msg="Planning your dinner party..."/>}
      {error&&<div style={{margin:'0 12px',background:'#fff',borderRadius:12,padding:16,color:'#c0392b',textAlign:'center'}}>{error}</div>}
      {result&&(
        <>
          <div style={{background:'#fff',margin:'0 12px 10px',borderRadius:12,padding:16}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:12}}>
              <p style={{fontWeight:800,fontSize:16,margin:0}}>Dinner Menu for {result.serves||guests}</p>
              <ModelBadge model={model}/>
            </div>
            {['starter','main','dessert'].map(course=>result.menu?.[course]?.length>0&&(
              <div key={course} style={{marginBottom:10}}>
                <span style={{background:course==='main'?G:'#f5f5f5',color:course==='main'?'#fff':'#666',borderRadius:6,padding:'3px 10px',fontSize:11,fontWeight:700,textTransform:'uppercase'}}>{course}</span>
                <p style={{margin:'6px 0 0',fontSize:14,color:'#333'}}>{result.menu[course].join('  ·  ')}</p>
              </div>
            ))}
            {result.hosting_tip&&<div style={{background:'#FFF9E6',borderRadius:8,padding:'10px 12px',marginTop:12}}><p style={{margin:0,fontSize:13,color:'#665500'}}>💡 {result.hosting_tip}</p></div>}
          </div>
          <div style={{background:'#fff',margin:'0 12px',borderRadius:12,padding:16}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:12}}>
              <p style={{fontWeight:800,fontSize:15,margin:0}}>Grocery List ({allItems.length} items)</p>
              <span style={{fontWeight:800,color:G}}>₹{total}</span>
            </div>
            {allItems.map((item:any,i:number)=><IngredientRow key={i} item={item} cart={cart} setCart={setCart}/>)}
            <AddAllBtn items={allItems} cart={cart} setCart={setCart} label={`Add All to Cart · ₹${total} 🛒`}/>
          </div>
        </>
      )}
    </div>
  );
};

// ─── FRIDGE SCREEN ────────────────────────────────
const FridgeScreen = ({cart,setCart}:any) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const [preview,setPreview] = useState<string|null>(null);
  const [b64,setB64] = useState<string|null>(null);
  const [mime,setMime] = useState<string|null>(null);
  const [result,setResult] = useState<any>(null);
  const [loading,setLoading] = useState(false);
  const [model,setModel] = useState<string|null>(null);
  const [selected,setSelected] = useState(0);
  const [error,setError] = useState('');
  const onFile = (e:React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if(!file) return;
    setMime(file.type);
    const reader = new FileReader();
    reader.onload = (ev) => { setPreview(ev.target?.result as string); setB64((ev.target?.result as string).split(',')[1]); };
    reader.readAsDataURL(file); setResult(null); setError('');
  };
  const analyze = async () => {
    if(!b64||!mime) return;
    setLoading(true); setResult(null); setError(''); setSelected(0);
    try { const raw = await callVision(b64,mime,P_FRIDGE,setModel); setResult(stripJson(raw)); }
    catch(e:any) { setError("Couldn't read the photo. Try a clearer shot."); }
    setLoading(false);
  };
  const dish = result?.dishes?.[selected];
  return (
    <div style={{padding:'0 0 16px'}}>
      <div style={{background:'#fff',margin:'10px 12px',borderRadius:12,padding:16}}>
        <p style={{fontWeight:800,fontSize:16,margin:'0 0 6px'}}>📸 Fridge kholke photo bhej</p>
        <p style={{fontSize:13,color:'#666',margin:'0 0 14px'}}>Upload a fridge photo — AI identifies what's inside and suggests dishes you can make right now.</p>
        <input ref={fileRef} type="file" accept="image/*" onChange={onFile} style={{display:'none'}}/>
        {!preview?(
          <div onClick={()=>fileRef.current?.click()} style={{border:'2px dashed #ddd',borderRadius:10,padding:'32px 16px',textAlign:'center',cursor:'pointer',color:'#888'}}>
            <p style={{fontSize:36,margin:'0 0 8px'}}>📷</p>
            <p style={{margin:0,fontWeight:600}}>Tap to upload fridge photo</p>
            <p style={{margin:'4px 0 0',fontSize:12}}>Pantry and shelf photos work too</p>
          </div>
        ):(
          <div>
            <img src={preview} alt="fridge" style={{width:'100%',borderRadius:8,maxHeight:220,objectFit:'cover'}}/>
            <div style={{display:'flex',gap:8,marginTop:10}}>
              <button onClick={()=>{setPreview(null);setB64(null);setResult(null);}} style={{flex:1,border:'1.5px solid #ddd',background:'#fff',borderRadius:8,padding:'10px',fontWeight:600,fontSize:13,cursor:'pointer'}}>Change Photo</button>
              <button onClick={analyze} style={{flex:2,background:G,color:'#fff',border:'none',borderRadius:8,padding:'10px',fontWeight:700,fontSize:13,cursor:'pointer'}}>🤖 Analyse Fridge</button>
            </div>
          </div>
        )}
      </div>
      {loading&&<Spinner msg="Reading your fridge..."/>}
      {error&&<div style={{margin:'0 12px',background:'#fff',borderRadius:12,padding:16,color:'#c0392b'}}>{error}</div>}
      {result&&(
        <>
          <div style={{background:'#fff',margin:'0 12px 10px',borderRadius:12,padding:16}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:8}}>
              <p style={{fontWeight:700,fontSize:14,margin:0}}>Ingredients spotted</p>
              <ModelBadge model={model}/>
            </div>
            <p style={{margin:0,fontSize:13,color:'#444',lineHeight:1.6}}>{result.identified_ingredients?.join('  ·  ')}</p>
          </div>
          <div style={{background:'#fff',margin:'0 12px',borderRadius:12,padding:16}}>
            <p style={{fontWeight:700,fontSize:15,margin:'0 0 12px'}}>What you can cook</p>
            <div style={{display:'flex',gap:8,marginBottom:16}}>
              {result.dishes?.map((d:any,i:number)=>(
                <div key={i} onClick={()=>setSelected(i)} style={{flex:1,background:selected===i?G:'#f5f5f5',borderRadius:10,padding:'10px 8px',textAlign:'center',cursor:'pointer'}}>
                  <p style={{margin:0,fontWeight:700,fontSize:13,color:selected===i?'#fff':'#222'}}>{d.name}</p>
                  <p style={{margin:'3px 0 0',fontSize:11,color:selected===i?'#90EE90':'#888'}}>{d.match_percent}% match</p>
                </div>
              ))}
            </div>
            {dish&&(
              <>
                <div style={{display:'flex',gap:8,marginBottom:12}}>
                  <span style={{background:'#E8F5E9',color:G,borderRadius:20,padding:'4px 12px',fontSize:12,fontWeight:600}}>⏱ {dish.cook_time}</span>
                  <span style={{background:'#E8F5E9',color:G,borderRadius:20,padding:'4px 12px',fontSize:12,fontWeight:600}}>{dish.difficulty}</span>
                </div>
                <div style={{background:'#E8F5E9',borderRadius:8,padding:'10px 12px',marginBottom:12}}>
                  <p style={{margin:0,fontSize:13,fontWeight:600,color:G}}>✅ You already have</p>
                  <p style={{margin:'4px 0 0',fontSize:13,color:'#444'}}>{dish.already_have?.join(', ')}</p>
                </div>
                {dish.missing?.length>0?(
                  <>
                    <p style={{fontWeight:700,color:'#c0392b',fontSize:14,margin:'0 0 8px'}}>🛒 Just need {dish.missing.length} more item{dish.missing.length>1?'s':''}:</p>
                    {dish.missing.map((item:any,j:number)=><IngredientRow key={j} item={item} cart={cart} setCart={setCart}/>)}
                    <AddAllBtn items={dish.missing} cart={cart} setCart={setCart} label="Order Missing Items"/>
                  </>
                ):(
                  <div style={{background:'#E8F5E9',borderRadius:8,padding:14,textAlign:'center'}}>
                    <p style={{margin:0,color:G,fontWeight:700}}>🎉 You have everything — start cooking!</p>
                  </div>
                )}
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
};

// ─── YOUTUBE SCREEN ───────────────────────────────
const YouTubeScreen = ({cart,setCart}:any) => {
  const [url,setUrl] = useState('');
  const [dishName,setDishName] = useState('');
  const [result,setResult] = useState<any>(null);
  const [loading,setLoading] = useState(false);
  const [model,setModel] = useState<string|null>(null);
  const [error,setError] = useState('');
  const [activeStep,setActiveStep] = useState<number|null>(null);
  const [showRecipe,setShowRecipe] = useState(false);
  const getYouTubeTitle = async (videoUrl:string):Promise<string|null> => {
    try {
      const r = await fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent(videoUrl)}&format=json`);
      if(r.ok){ const d = await r.json(); return d.title; }
    } catch {}
    return null;
  };
  const run = async () => {
    if(!url.trim()&&!dishName.trim()) return;
    setLoading(true); setResult(null); setError(''); setShowRecipe(false);
    let title = url.trim()?(await getYouTubeTitle(url)||dishName||'the recipe in this video'):dishName;
    try { const raw = await callAI(P_YOUTUBE(title,dishName),setModel); setResult(stripJson(raw)); }
    catch(e:any){ setError('Could not process. Try entering the dish name manually.'); }
    setLoading(false);
  };
  const items = result?.ingredients||[];
  const total = items.reduce((s:number,i:any)=>s+(i.price||0),0);
  return (
    <div style={{padding:'0 0 16px'}}>
      <div style={{background:'#fff',margin:'10px 12px',borderRadius:12,padding:16}}>
        <p style={{fontWeight:800,fontSize:16,margin:'0 0 6px'}}>🎬 YouTube Wala Recipe</p>
        <p style={{fontSize:13,color:'#666',margin:'0 0 14px'}}>Paste a YouTube recipe link — AI extracts every ingredient, builds your cart, and gives you the full cooking steps.</p>
        <p style={{fontSize:13,fontWeight:600,color:'#444',margin:'0 0 6px'}}>YouTube URL</p>
        <input value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://youtube.com/watch?v=..."
          style={{width:'100%',border:'1.5px solid #ddd',borderRadius:8,padding:'10px 14px',fontSize:14,outline:'none',boxSizing:'border-box',marginBottom:10}}/>
        <p style={{fontSize:13,fontWeight:600,color:'#444',margin:'0 0 6px'}}>Dish Name <span style={{fontWeight:400,color:'#888'}}>(helps if the URL doesn't load)</span></p>
        <input value={dishName} onChange={e=>setDishName(e.target.value)} placeholder="e.g. Dal Makhani, Biryani, Butter Chicken..."
          onKeyDown={e=>e.key==='Enter'&&run()}
          style={{width:'100%',border:'1.5px solid #ddd',borderRadius:8,padding:'10px 14px',fontSize:14,outline:'none',boxSizing:'border-box',marginBottom:14}}/>
        <button onClick={run} style={{background:G,color:'#fff',border:'none',borderRadius:8,padding:'13px 20px',fontWeight:700,fontSize:14,cursor:'pointer',width:'100%'}}>🤖 Get Ingredients + Recipe Steps</button>
      </div>
      {loading&&<Spinner msg="Reading the recipe..."/>}
      {error&&<div style={{margin:'0 12px',background:'#fff',borderRadius:12,padding:16,color:'#c0392b'}}>{error}</div>}
      {result&&(
        <>
          <div style={{background:'#fff',margin:'0 12px 10px',borderRadius:12,padding:16}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:10}}>
              <div>
                <p style={{fontWeight:800,fontSize:16,margin:'0 0 4px'}}>{result.dish}</p>
                <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
                  <span style={{background:'#E8F5E9',color:G,borderRadius:20,padding:'3px 10px',fontSize:12,fontWeight:600}}>⏱ {result.cook_time}</span>
                  <span style={{background:'#E8F5E9',color:G,borderRadius:20,padding:'3px 10px',fontSize:12,fontWeight:600}}>{result.difficulty}</span>
                  <span style={{background:'#E8F5E9',color:G,borderRadius:20,padding:'3px 10px',fontSize:12,fontWeight:600}}>👥 Serves {result.servings}</span>
                </div>
              </div>
              <ModelBadge model={model}/>
            </div>
            {result.chef_tip&&<div style={{background:'#FFF9E6',borderRadius:8,padding:'10px 12px',marginBottom:12}}><p style={{margin:0,fontSize:13,color:'#665500'}}>👨‍🍳 <strong>Chef's tip:</strong> {result.chef_tip}</p></div>}
            <button onClick={()=>setShowRecipe(!showRecipe)}
              style={{background:'#f5f5f5',border:'none',borderRadius:8,padding:'10px 14px',fontWeight:700,fontSize:13,cursor:'pointer',width:'100%',textAlign:'left',display:'flex',justifyContent:'space-between'}}>
              <span>📋 {showRecipe?'Hide':'Show'} Recipe Steps ({result.recipe_steps?.length} steps)</span>
              <span>{showRecipe?'▲':'▼'}</span>
            </button>
            {showRecipe&&result.recipe_steps?.map((step:any,i:number)=>(
              <div key={i} onClick={()=>setActiveStep(activeStep===i?null:i)}
                style={{marginTop:8,borderRadius:8,overflow:'hidden',border:'1px solid #f0f0f0',cursor:'pointer'}}>
                <div style={{background:activeStep===i?G:'#f9f9f9',padding:'10px 14px',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                  <div style={{display:'flex',gap:10,alignItems:'center'}}>
                    <span style={{background:activeStep===i?'rgba(255,255,255,0.3)':G,color:'#fff',borderRadius:'50%',width:24,height:24,display:'flex',alignItems:'center',justifyContent:'center',fontSize:12,fontWeight:800,flexShrink:0}}>{step.step}</span>
                    <span style={{fontWeight:700,fontSize:14,color:activeStep===i?'#fff':'#222'}}>{step.title}</span>
                  </div>
                  {step.duration&&<span style={{fontSize:11,color:activeStep===i?'#90EE90':'#888'}}>⏱ {step.duration}</span>}
                </div>
                {activeStep===i&&<div style={{padding:'12px 14px',background:'#fff'}}><p style={{margin:0,fontSize:13,color:'#444',lineHeight:1.6}}>{step.instruction}</p></div>}
              </div>
            ))}
          </div>
          <div style={{background:'#fff',margin:'0 12px',borderRadius:12,padding:16}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:12}}>
              <p style={{fontWeight:800,fontSize:15,margin:0}}>Ingredients ({items.length} items)</p>
              <span style={{fontWeight:800,color:G}}>₹{total}</span>
            </div>
            {items.map((item:any,i:number)=><IngredientRow key={i} item={item} cart={cart} setCart={setCart}/>)}
            <AddAllBtn items={items} cart={cart} setCart={setCart} label={`Add All to Cart · ₹${total} 🛒`}/>
          </div>
        </>
      )}
    </div>
  );
};

// ─── HOSTEL SCREEN ────────────────────────────────
const HostelScreen = ({cart,setCart}:any) => {
  const [want,setWant] = useState('');
  const [budget,setBudget] = useState('150');
  const [equipment,setEquipment] = useState<string[]>(['induction']);
  const [priority,setPriority] = useState('balanced');
  const [result,setResult] = useState<any>(null);
  const [loading,setLoading] = useState(false);
  const [model,setModel] = useState<string|null>(null);
  const [selected,setSelected] = useState(0);
  const [error,setError] = useState('');
  const equipmentOpts = ['induction','microwave','gas stove','electric kettle','no stove (cold only)'];
  const priorityOpts = [
    {id:'balanced',label:'⚖️ Best Value',desc:'Taste + budget balanced'},
    {id:'protein', label:'💪 Max Protein',desc:'For the gym crowd'},
    {id:'quick',   label:'⚡ Fastest',   desc:'Under 10 mins'},
  ];
  const toggleEq = (eq:string) => setEquipment(prev=>prev.includes(eq)?prev.filter(x=>x!==eq):[...prev,eq]);
  const run = async () => {
    setLoading(true); setResult(null); setError('');
    try { const raw = await callAI(P_HOSTEL(want,budget,equipment,priority),setModel); setResult(stripJson(raw)); setSelected(0); }
    catch(e:any){ setError('Something went wrong. Try again.'); }
    setLoading(false);
  };
  const opt = result?.options?.[selected];
  return (
    <div style={{padding:'0 0 16px'}}>
      <div style={{background:'#fff',margin:'10px 12px',borderRadius:12,padding:16}}>
        <p style={{fontWeight:800,fontSize:16,margin:'0 0 4px'}}>🏠 Hostel Jugaad Mode</p>
        <p style={{fontSize:13,color:'#666',margin:'0 0 14px'}}>Tell AI your equipment and budget. It gives you 3 meal options ranked by value, protein, and cook time — you pick one.</p>
        <p style={{fontSize:13,fontWeight:600,color:'#444',margin:'0 0 6px'}}>What are you in the mood for?</p>
        <input value={want} onChange={e=>setWant(e.target.value)} placeholder="e.g. something filling, high protein, South Indian..."
          style={{width:'100%',border:'1.5px solid #ddd',borderRadius:8,padding:'10px 14px',fontSize:14,outline:'none',boxSizing:'border-box',marginBottom:14}}/>
        <p style={{fontSize:13,fontWeight:600,color:'#444',margin:'0 0 6px'}}>Budget per person (₹)</p>
        <div style={{display:'flex',gap:8,marginBottom:14}}>
          {['100','150','200','300'].map(b=>(
            <button key={b} onClick={()=>setBudget(b)} style={{background:budget===b?G:'#f5f5f5',color:budget===b?'#fff':'#333',border:'none',borderRadius:8,padding:'8px 14px',fontWeight:700,cursor:'pointer'}}>₹{b}</button>
          ))}
        </div>
        <p style={{fontSize:13,fontWeight:600,color:'#444',margin:'0 0 6px'}}>Equipment available</p>
        <div style={{display:'flex',flexWrap:'wrap',gap:6,marginBottom:14}}>
          {equipmentOpts.map(eq=>(
            <span key={eq} onClick={()=>toggleEq(eq)} style={{background:equipment.includes(eq)?G:'#f5f5f5',color:equipment.includes(eq)?'#fff':'#444',borderRadius:20,padding:'5px 12px',fontSize:12,fontWeight:600,cursor:'pointer'}}>{eq}</span>
          ))}
        </div>
        <p style={{fontSize:13,fontWeight:600,color:'#444',margin:'0 0 8px'}}>What matters most?</p>
        <div style={{display:'flex',gap:8,marginBottom:14}}>
          {priorityOpts.map(p=>(
            <div key={p.id} onClick={()=>setPriority(p.id)} style={{flex:1,background:priority===p.id?G:'#f5f5f5',borderRadius:10,padding:'10px 8px',textAlign:'center',cursor:'pointer'}}>
              <p style={{margin:'0 0 2px',fontWeight:700,fontSize:12,color:priority===p.id?'#fff':'#222'}}>{p.label}</p>
              <p style={{margin:0,fontSize:10,color:priority===p.id?'#90EE90':'#888'}}>{p.desc}</p>
            </div>
          ))}
        </div>
        <button onClick={run} style={{background:G,color:'#fff',border:'none',borderRadius:8,padding:'13px 20px',fontWeight:700,fontSize:14,cursor:'pointer',width:'100%'}}>🤖 Find My Best Options</button>
      </div>
      {loading&&<Spinner msg="Finding the best hostel meals..."/>}
      {error&&<div style={{margin:'0 12px',background:'#fff',borderRadius:12,padding:16,color:'#c0392b'}}>{error}</div>}
      {result&&(
        <>
          <div style={{background:'#fff',margin:'0 12px 10px',borderRadius:12,padding:16}}>
            <p style={{fontWeight:800,fontSize:15,margin:'0 0 12px'}}>⚖️ 3 Options — Pick One</p>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:8,marginBottom:14}}>
              {result.options?.map((opt:any,i:number)=>(
                <div key={i} onClick={()=>setSelected(i)} style={{background:selected===i?G:'#f9f9f9',borderRadius:10,padding:10,textAlign:'center',cursor:'pointer',border:selected===i?`2px solid ${G}`:'2px solid transparent'}}>
                  <p style={{fontSize:20,margin:'0 0 4px'}}>{opt.emoji}</p>
                  <p style={{margin:'0 0 2px',fontWeight:800,fontSize:11,color:selected===i?'#fff':'#222'}}>{opt.label}</p>
                  <p style={{margin:'0 0 4px',fontSize:10,color:selected===i?'#90EE90':'#888'}}>{opt.dish}</p>
                  <p style={{margin:'0 0 2px',fontWeight:700,fontSize:13,color:selected===i?'#F8D442':G}}>₹{opt.cost_per_person}</p>
                  <p style={{margin:0,fontSize:10,color:selected===i?'#90EE90':'#888'}}>💪 {opt.protein_g}g</p>
                </div>
              ))}
            </div>
            <div style={{background:'#f9f9f9',borderRadius:8,padding:12,marginBottom:12}}>
              <p style={{margin:'0 0 8px',fontWeight:700,fontSize:13}}>Quick Compare</p>
              {['cost_per_person','protein_g','cook_time'].map((key:string)=>(
                <div key={key} style={{display:'flex',gap:8,marginBottom:6,alignItems:'center'}}>
                  <span style={{fontSize:11,color:'#888',width:80,flexShrink:0}}>{key==='cost_per_person'?'💰 Cost':key==='protein_g'?'💪 Protein':'⏱ Time'}</span>
                  {result.options?.map((o:any,i:number)=>(
                    <span key={i} style={{flex:1,textAlign:'center',fontSize:12,fontWeight:selected===i?800:500,color:selected===i?G:'#444'}}>
                      {key==='cost_per_person'?`₹${o[key]}`:key==='protein_g'?`${o[key]}g`:o[key]}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
          {opt&&(
            <div style={{background:'#fff',margin:'0 12px',borderRadius:12,padding:16}}>
              <div style={{display:'flex',gap:12,alignItems:'center',marginBottom:12}}>
                <span style={{fontSize:32}}>{opt.emoji}</span>
                <div><p style={{margin:0,fontWeight:800,fontSize:16}}>{opt.dish}</p><p style={{margin:0,fontSize:13,color:'#666'}}>{opt.tagline}</p></div>
              </div>
              <div style={{background:'#E8F5E9',borderRadius:8,padding:'10px 12px',marginBottom:12}}><p style={{margin:0,fontSize:13,color:G}}>✅ {opt.why_good}</p></div>
              {opt.quick_steps?.length>0&&(
                <div style={{marginBottom:12}}>
                  <p style={{fontWeight:700,fontSize:14,margin:'0 0 8px'}}>Steps</p>
                  {opt.quick_steps.map((step:string,i:number)=>(
                    <div key={i} style={{display:'flex',gap:10,marginBottom:6,alignItems:'flex-start'}}>
                      <span style={{background:G,color:'#fff',borderRadius:'50%',width:20,height:20,display:'flex',alignItems:'center',justifyContent:'center',fontSize:11,fontWeight:800,flexShrink:0}}>{i+1}</span>
                      <p style={{margin:0,fontSize:13,color:'#444',lineHeight:1.5}}>{step}</p>
                    </div>
                  ))}
                </div>
              )}
              <p style={{fontWeight:700,fontSize:14,margin:'0 0 8px'}}>What to order</p>
              {opt.ingredients?.map((item:any,j:number)=><IngredientRow key={j} item={item} cart={cart} setCart={setCart}/>)}
              <AddAllBtn items={opt.ingredients||[]} cart={cart} setCart={setCart} label={`Order for ₹${opt.cost_per_person}/person 🛒`}/>
            </div>
          )}
        </>
      )}
    </div>
  );
};

// ─── CART SCREEN ──────────────────────────────────
const CartScreen = ({cart,setCart}:any) => {
  const total = cart.reduce((s:number,i:any)=>s+i.price*i.qty,0);
  const savings = Math.round(total*0.05);
  const itemCount = cart.reduce((s:number,i:any)=>s+i.qty,0);
  const [kirana,setKirana] = useState<any>(null);
  const [kiranaLoading,setKiranaLoading] = useState(false);
  const [kiranaError,setKiranaError] = useState('');
  const [model,setModel] = useState<string|null>(null);
  const compareKirana = async () => {
    setKiranaLoading(true); setKirana(null); setKiranaError('');
    try { const items = cart.map((i:any)=>i.name).join(', '); const raw = await callAI(P_KIRANA(total,items),setModel); setKirana(stripJson(raw)); }
    catch(e:any){ setKiranaError('Comparison failed. Try again.'); }
    setKiranaLoading(false);
  };
  if(!cart.length) return (
    <div style={{textAlign:'center',padding:'60px 20px',color:'#999'}}>
      <p style={{fontSize:48}}>🛒</p>
      <p style={{fontWeight:700,fontSize:18,color:'#444'}}>Your cart is empty</p>
      <p style={{fontSize:14}}>Use AI Assistant to build your cart</p>
    </div>
  );
  return (
    <div style={{padding:'0 0 16px'}}>
      <div style={{background:'#fff',margin:'10px 12px',borderRadius:12,padding:16}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:14}}>
          <p style={{fontWeight:800,fontSize:16,margin:0}}>Cart · {itemCount} item{itemCount!==1?'s':''}</p>
          <span onClick={()=>setCart([])} style={{color:'#c0392b',fontSize:13,fontWeight:600,cursor:'pointer'}}>Clear all</span>
        </div>
        {cart.map((item:any)=>(
          <div key={item.id} style={{display:'flex',alignItems:'center',gap:12,padding:'10px 0',borderBottom:'1px solid #f0f0f0'}}>
            <span style={{fontSize:26}}>{item.emoji}</span>
            <div style={{flex:1}}>
              <p style={{margin:0,fontWeight:600,fontSize:14}}>{item.name}</p>
              <p style={{margin:0,fontSize:13,color:G,fontWeight:700}}>₹{item.price}</p>
            </div>
            <div style={{display:'flex',alignItems:'center',gap:8,background:'#f5f5f5',borderRadius:8,padding:'4px 10px'}}>
              <button onClick={()=>setCart((c:any[])=>c.map((x:any)=>x.id===item.id?{...x,qty:Math.max(0,x.qty-1)}:x).filter((x:any)=>x.qty>0))}
                style={{background:G,color:'#fff',border:'none',borderRadius:4,width:22,height:22,fontSize:16,cursor:'pointer'}}>−</button>
              <span style={{fontWeight:700,minWidth:20,textAlign:'center'}}>{item.qty}</span>
              <button onClick={()=>setCart((c:any[])=>c.map((x:any)=>x.id===item.id?{...x,qty:x.qty+1}:x))}
                style={{background:G,color:'#fff',border:'none',borderRadius:4,width:22,height:22,fontSize:16,cursor:'pointer'}}>+</button>
            </div>
          </div>
        ))}
      </div>
      <div style={{background:'#fff',margin:'0 12px 10px',borderRadius:12,padding:16}}>
        <p style={{fontWeight:700,fontSize:15,margin:'0 0 12px'}}>Bill Summary</p>
        {[['Subtotal',`₹${total}`,'#333'],['AI Savings 🎉',`−₹${savings}`,G],['Delivery','FREE',G]].map(([label,val,color])=>(
          <div key={label as string} style={{display:'flex',justifyContent:'space-between',marginBottom:8}}>
            <span style={{fontSize:14,color:'#555'}}>{label}</span>
            <span style={{fontWeight:600,color:color as string}}>{val}</span>
          </div>
        ))}
        <div style={{borderTop:'2px solid #f0f0f0',paddingTop:10,display:'flex',justifyContent:'space-between'}}>
          <span style={{fontWeight:800,fontSize:17}}>Total</span>
          <span style={{fontWeight:800,fontSize:17,color:G}}>₹{total-savings}</span>
        </div>
        <button style={{background:G,color:'#fff',border:'none',borderRadius:10,padding:'15px 20px',fontWeight:700,fontSize:15,cursor:'pointer',width:'100%',marginTop:16}}>
          ⚡ Place Order · Arrives in 10 mins
        </button>
      </div>
      <div style={{background:'#fff',margin:'0 12px',borderRadius:12,padding:16}}>
        <p style={{fontWeight:700,fontSize:15,margin:'0 0 4px'}}>🏪 Kirana Store vs BlinkShit</p>
        <p style={{fontSize:13,color:'#666',margin:'0 0 12px'}}>AI calculates the real cost of walking, riding, or taking an auto to the nearest kirana — including travel time, fuel, and auto fare. No fake numbers.</p>
        {!kirana&&!kiranaLoading&&(
          <button onClick={compareKirana} style={{background:'#f5f5f5',color:'#333',border:'1.5px solid #ddd',borderRadius:8,padding:'12px 20px',fontWeight:700,fontSize:14,cursor:'pointer',width:'100%'}}>🤖 Compare Real Costs</button>
        )}
        {kiranaLoading&&<Spinner msg="Calculating kirana costs for Roorkee..."/>}
        {kiranaError&&<p style={{color:'#c0392b',fontSize:13}}>{kiranaError}</p>}
        {kirana&&(
          <>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8,marginBottom:12}}>
              <div style={{background:`${G}15`,borderRadius:10,padding:12,border:`2px solid ${G}`}}>
                <p style={{margin:'0 0 6px',fontWeight:800,fontSize:13,color:G}}>⚡ BlinkShit</p>
                <p style={{margin:'0 0 4px',fontSize:22,fontWeight:800,color:G}}>₹{kirana.blinkit?.total_cost||total+15}</p>
                <p style={{margin:'0 0 2px',fontSize:11,color:'#555'}}>⏱ {kirana.blinkit?.time_mins||10} mins</p>
                <p style={{margin:0,fontSize:11,color:'#555'}}>📦 {kirana.blinkit?.availability_percent||96}% items available</p>
              </div>
              <div style={{background:'#f9f9f9',borderRadius:10,padding:12}}>
                <p style={{margin:'0 0 6px',fontWeight:800,fontSize:13,color:'#444'}}>🏪 Kirana (~{kirana.estimated_kirana_distance_m}m away)</p>
                <p style={{margin:'0 0 6px',fontSize:11,color:'#555',fontWeight:600}}>Effective cost by mode:</p>
                <div style={{display:'flex',flexDirection:'column',gap:3}}>
                  <div style={{display:'flex',justifyContent:'space-between',fontSize:12}}>
                    <span>🚶 Walk ({kirana.kirana_walking?.travel_time_mins} min)</span>
                    <span style={{fontWeight:700}}>₹{kirana.kirana_walking?.total_effective_cost_rs}</span>
                  </div>
                  <div style={{display:'flex',justifyContent:'space-between',fontSize:12}}>
                    <span>🛵 Two-wheeler ({kirana.kirana_two_wheeler?.travel_time_mins} min)</span>
                    <span style={{fontWeight:700}}>₹{kirana.kirana_two_wheeler?.total_effective_cost_rs}</span>
                  </div>
                  <div style={{display:'flex',justifyContent:'space-between',fontSize:12}}>
                    <span>🛺 Auto ({kirana.kirana_auto?.travel_time_mins} min)</span>
                    <span style={{fontWeight:700}}>₹{kirana.kirana_auto?.total_effective_cost_rs}</span>
                  </div>
                </div>
                <p style={{margin:'6px 0 0',fontSize:10,color:'#888'}}>Includes travel time cost @ ₹90/hr</p>
              </div>
            </div>
            <div style={{background:kirana.winner==='blinkit'?`${G}15`:'#FFF9E6',borderRadius:8,padding:'12px 14px',marginBottom:10}}>
              <p style={{margin:'0 0 4px',fontWeight:800,fontSize:14,color:kirana.winner==='blinkit'?G:'#665500'}}>
                {kirana.winner==='blinkit'?'✅ BlinkShit Wins':'🏪 Kirana Wins'} — {kirana.winner_reason}
              </p>
              <p style={{margin:0,fontSize:12,color:'#555'}}>{kirana.verdict}</p>
            </div>
            <div style={{background:'#f9f9f9',borderRadius:8,padding:10,marginBottom:8}}>
              <p style={{margin:'0 0 4px',fontWeight:700,fontSize:12,color:'#444'}}>How we calculated this</p>
              <p style={{margin:0,fontSize:11,color:'#888',lineHeight:1.5}}>
                Walk cost = time × ₹90/hr · Two-wheeler = fuel (₹{kirana.kirana_two_wheeler?.fuel_cost_rs}) + time cost · Auto = actual fare + time cost. Kirana prices estimated 5-10% cheaper on staples. Availability risk factored in.
              </p>
            </div>
            <button onClick={()=>setKirana(null)} style={{background:'none',border:'none',color:'#888',fontSize:12,cursor:'pointer',width:'100%'}}>Recalculate ↺</button>
          </>
        )}
      </div>
    </div>
  );
};

// ─── MAIN APP ─────────────────────────────────────
export default function App() {
  const [screen,setScreen] = useState('home');
  const [cart,setCart] = useState<any[]>([]);
  const cartCount = cart.reduce((s:number,i:any)=>s+i.qty,0);
  const isSubScreen = ['guests','fridge','youtube','hostel'].includes(screen);
  const screenLabel:Record<string,string> = {
    guests:'Guests Tomorrow', fridge:'Fridge Photo',
    youtube:'YouTube Wala Recipe', hostel:'Hostel Jugaad Mode',
  };
  const renderScreen = () => {
    switch(screen){
      case 'home':      return <HomeScreen setScreen={setScreen} cart={cart} setCart={setCart}/>;
      case 'assistant': return <AssistantHub setScreen={setScreen}/>;
      case 'guests':    return <GuestsScreen cart={cart} setCart={setCart}/>;
      case 'fridge':    return <FridgeScreen cart={cart} setCart={setCart}/>;
      case 'youtube':   return <YouTubeScreen cart={cart} setCart={setCart}/>;
      case 'hostel':    return <HostelScreen cart={cart} setCart={setCart}/>;
      case 'cart':      return <CartScreen cart={cart} setCart={setCart}/>;
      default:          return <HomeScreen setScreen={setScreen} cart={cart} setCart={setCart}/>;
    }
  };
  return (
    <div style={{fontFamily:"'Segoe UI', sans-serif",background:'#F5F5F5',minHeight:'100vh',maxWidth:430,margin:'0 auto',paddingBottom:70}}>
      <div style={{background:G,padding:'12px 16px',position:'sticky',top:0,zIndex:50}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
          <div>
            {isSubScreen?(
              <div>
                <span onClick={()=>setScreen('assistant')} style={{color:'#90EE90',fontSize:12,cursor:'pointer'}}>← AI Assistant</span>
                <p style={{color:'#fff',fontWeight:800,fontSize:16,margin:0}}>{screenLabel[screen]}</p>
              </div>
            ):(
              <div>
                <span style={{color:'#fff',fontWeight:800,fontSize:22}}>BlinkShit</span>
                <p style={{color:'#90EE90',fontSize:10,margin:0}}>Delivery in 10 minutes Fast AF</p>
              </div>
            )}
          </div>
          <span style={{background:'#F8D442',borderRadius:20,padding:'3px 10px',fontSize:11,fontWeight:700,color:'#000'}}>📍 Roorkee</span>
        </div>
        {screen==='home'&&(
          <div onClick={()=>setScreen('assistant')} style={{background:'#fff',borderRadius:8,padding:'9px 14px',marginTop:10,display:'flex',alignItems:'center',gap:8,cursor:'pointer'}}>
            <span>🔍</span><span style={{color:'#999',fontSize:13}}>Search</span>
          </div>
        )}
      </div>
      {renderScreen()}
      <div style={{position:'fixed',bottom:0,left:'50%',transform:'translateX(-50%)',width:'100%',maxWidth:430,background:'#fff',borderTop:'1px solid #eee',display:'flex',zIndex:100}}>
        {[{id:'home',icon:'🏠',label:'Home'},{id:'assistant',icon:'🤖',label:'AI Assistant'},{id:'cart',icon:'🛒',label:cartCount?`Cart (${cartCount})`:'Cart'}].map(n=>{
          const active = n.id===(isSubScreen?'assistant':screen);
          return (
            <div key={n.id} onClick={()=>setScreen(n.id)} style={{flex:1,padding:'10px 0',textAlign:'center',cursor:'pointer',color:active?G:'#999'}}>
              <div style={{fontSize:22}}>{n.icon}</div>
              <div style={{fontSize:10,fontWeight:600,marginTop:2}}>{n.label}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
