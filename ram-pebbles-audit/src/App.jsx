import{useState,useMemo}from"react";
import{BarChart,Bar,PieChart,Pie,Cell,AreaChart,Area,XAxis,YAxis,CartesianGrid,Tooltip,ResponsiveContainer,Legend}from"recharts";
import{EQUIPOS as EQ,S}from"./data.js";

const C={bg:"#F2F8F7",cream:"#EAF5F2",cream2:"#D9EFE9",nav:"#044840",navB:"#066B5A",border:"#A8D8CF",border2:"#D9EFE9",txt:"#030E0C",txt2:"#1A3530",txtM:"#3A5A52",txtH:"#6A8880",acc:"#f59e0b",tq:"#0A9B82",tqD:"#077060",red:"#C0001E",grn:"#22C55E",amb:"#A86000",w:"#ffffff"};
const mn="'Share Tech Mono',monospace";const rj="'Rajdhani',sans-serif";const bw="'Barlow',sans-serif";const bc="'Barlow Condensed',sans-serif";
const CL=["#0A9B82","#f59e0b","#3b82f6","#8b5cf6","#ef4444","#06b6d4","#ec4899","#6366f1","#14b8a6","#84cc16"];
const hiC=v=>v>=80?C.grn:v>=60?C.amb:v>=40?"#f87171":C.red;
const hiL=v=>v>=80?"NORMAL":v>=60?"ALERTA":v>=40?"RIESGO":"CRÍTICO";
const fmtH=h=>h>=1000?`${(h/1000).toFixed(1)}K hrs`:`${h.toFixed(1)} hrs`;
const fmtN=n=>n>=1000?`${(n/1000).toFixed(1)}K`:n.toString();

// Calcular Health Index por equipo basado en disponibilidad y MTTR
const calcHI=(e)=>{const d=e.disp;return d>=90?Math.min(95,Math.round(d)):d>=75?Math.round(60+((d-75)/15)*20):d>=50?Math.round(40+((d-50)/25)*20):Math.round(d*0.8)};

const Card=({children,style:st,...p})=><div style={{background:C.w,borderRadius:12,border:`1px solid ${C.border2}`,padding:"18px 20px",...st}} {...p}>{children}</div>;
const KPI=({l,v,s,color:cl,ic})=><Card><div style={{display:"flex",alignItems:"center",gap:6,marginBottom:6}}>{ic&&<span style={{fontSize:18}}>{ic}</span>}<span style={{fontSize:10,fontWeight:600,color:C.txtM,letterSpacing:"0.06em",textTransform:"uppercase",fontFamily:bc}}>{l}</span></div><div style={{fontSize:24,fontWeight:700,fontFamily:rj,color:cl||C.txt,letterSpacing:"-0.02em"}}>{v}</div>{s&&<div style={{fontSize:10,color:C.txtH,marginTop:3,fontFamily:mn}}>{s}</div>}</Card>;
const Badge=({children,color:cl})=><span style={{fontSize:9,padding:"2px 10px",borderRadius:4,background:`${cl}14`,color:cl,fontWeight:600,fontFamily:bc,letterSpacing:"0.5px"}}>{children}</span>;
const TH=({cols})=><thead><tr style={{borderBottom:`1px solid ${C.border}`}}>{cols.map(h=><th key={h} style={{textAlign:"left",padding:"8px 10px",fontSize:9,fontWeight:700,color:C.txtM,letterSpacing:"0.06em",textTransform:"uppercase",fontFamily:bc}}>{h}</th>)}</tr></thead>;
const Sem=({v})=>{const cl=hiC(v);return<div style={{width:10,height:10,borderRadius:"50%",background:cl,boxShadow:v<40?`0 0 8px ${cl}`:"none",flexShrink:0}}/>;};
const G=({cols:c,children,mt})=><div style={{display:"grid",gridTemplateColumns:`repeat(${c},1fr)`,gap:12,marginTop:mt||0}}>{children}</div>;

// Gauge Component
function HIGauge({value,size:sz}){
  const s=sz||120;const r=s*0.37;const cl=hiC(value);
  const circ=2*Math.PI*r;const arc=circ*0.75;const off=arc-(arc*Math.min(value,100)/100);
  return(<svg width={s} height={s*0.88} viewBox={`0 0 ${s} ${s*0.88}`}>
    <circle cx={s/2} cy={s*0.52} r={r} fill="none" stroke={C.cream2} strokeWidth={s*0.08} strokeDasharray={`${arc} ${circ}`} strokeDashoffset={`${-circ*0.125}`} strokeLinecap="round"/>
    <circle cx={s/2} cy={s*0.52} r={r} fill="none" stroke={cl} strokeWidth={s*0.08} strokeDasharray={`${arc} ${circ}`} strokeDashoffset={`${-circ*0.125+off}`} strokeLinecap="round" style={{transition:"all 1s cubic-bezier(0.4,0,0.2,1)"}}/>
    <text x={s/2} y={s*0.48} textAnchor="middle" fill={cl} fontSize={s*0.22} fontWeight="700" fontFamily={mn}>{value}</text>
    <text x={s/2} y={s*0.62} textAnchor="middle" fill={cl} fontSize={s*0.07} fontWeight="700" letterSpacing="2" fontFamily={mn}>{hiL(value)}</text>
  </svg>);
}

// ═══ FLEET DASHBOARD ═══
function FleetView({onSelect}){
  const equipos=useMemo(()=>EQ.map(e=>({...e,hi:calcHI(e)})),[]);
  const hiDist=useMemo(()=>{const d={NORMAL:0,ALERTA:0,RIESGO:0,CRÍTICO:0};equipos.forEach(e=>{d[hiL(e.hi)]++});return Object.entries(d).map(([n,v])=>({name:n,value:v}));},[equipos]);
  const hiAvg=Math.round(equipos.reduce((s,e)=>s+e.hi,0)/equipos.length);
  const criticos=equipos.filter(e=>e.hi<40).length;
  const riesgo=equipos.filter(e=>e.hi>=40&&e.hi<60).length;
  const topModos=useMemo(()=>Object.entries(S.mf).slice(0,10).map(([n,v])=>({name:n.length>25?n.slice(0,25)+"…":n,value:v})),[]);
  const topTipos=useMemo(()=>Object.entries(S.tp).map(([n,v])=>({name:n,value:v})),[]);
  const [sortBy,setSortBy]=useState("hrs");
  const sorted=useMemo(()=>[...equipos].sort((a,b)=>sortBy==="hrs"?b.hrs-a.hrs:sortBy==="ev"?b.ev-a.ev:sortBy==="hi"?a.hi-b.hi:b.mttr-a.mttr),[equipos,sortBy]);

  return(<div>
    <G cols={5}>
      <KPI l="Equipos en flota" v={S.neq} ic="⚙️" s={`${S.ev.toLocaleString()} eventos totales`}/>
      <KPI l="Horas perdidas" v={fmtH(S.hrs)} ic="⏱" color={C.red} s={S.per}/>
      <KPI l="HI Promedio" v={hiAvg} ic="📊" color={hiC(hiAvg)} s={hiL(hiAvg)}/>
      <KPI l="Críticos" v={criticos} ic="🔴" color={C.red} s={`${riesgo} en riesgo`}/>
      <KPI l="MTTR Promedio" v={`${(S.hrs/S.ev).toFixed(1)}h`} ic="🔧" s="hrs/evento"/>
    </G>

    <G cols={3} mt={16}>
      <Card>
        <div style={{fontSize:13,fontWeight:700,fontFamily:rj,color:C.txt2,marginBottom:10}}>Distribución Health Index</div>
        <ResponsiveContainer width="100%" height={200}>
          <PieChart><Pie data={hiDist} cx="50%" cy="50%" innerRadius={48} outerRadius={78} dataKey="value" paddingAngle={3} strokeWidth={0}>
            {hiDist.map((d,i)=><Cell key={i} fill={d.name==="NORMAL"?C.grn:d.name==="ALERTA"?C.amb:d.name==="RIESGO"?"#f87171":C.red}/>)}</Pie>
            <Tooltip contentStyle={{borderRadius:8,border:`1px solid ${C.border}`,fontSize:11,fontFamily:mn}}/><Legend iconType="circle" wrapperStyle={{fontSize:10,fontFamily:bw}}/></PieChart>
        </ResponsiveContainer>
      </Card>
      <Card>
        <div style={{fontSize:13,fontWeight:700,fontFamily:rj,color:C.txt2,marginBottom:10}}>Tipos de detención</div>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={topTipos} layout="vertical" margin={{left:50}}>
            <XAxis type="number" tick={{fontSize:9,fill:C.txtM,fontFamily:mn}} axisLine={false} tickFormatter={fmtN}/>
            <YAxis type="category" dataKey="name" tick={{fontSize:10,fill:C.txt2,fontFamily:bc}} axisLine={false} width={50}/>
            <Tooltip formatter={v=>v.toLocaleString()} contentStyle={{borderRadius:8,border:`1px solid ${C.border}`,fontSize:11}}/><Bar dataKey="value" fill={C.tq} radius={[0,4,4,0]}/>
          </BarChart>
        </ResponsiveContainer>
      </Card>
      <Card>
        <div style={{fontSize:13,fontWeight:700,fontFamily:rj,color:C.txt2,marginBottom:10}}>Top modos de falla</div>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={topModos} layout="vertical" margin={{left:100}}>
            <XAxis type="number" tick={{fontSize:9,fill:C.txtM,fontFamily:mn}} axisLine={false} tickFormatter={fmtN}/>
            <YAxis type="category" dataKey="name" tick={{fontSize:9,fill:C.txt2}} axisLine={false} width={100}/>
            <Tooltip formatter={v=>v.toLocaleString()} contentStyle={{borderRadius:8,border:`1px solid ${C.border}`,fontSize:11}}/><Bar dataKey="value" fill={C.acc} radius={[0,4,4,0]}/>
          </BarChart>
        </ResponsiveContainer>
      </Card>
    </G>

    <Card style={{marginTop:16}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
        <div style={{fontSize:14,fontWeight:700,fontFamily:rj,color:C.txt2}}>Flota de equipos — {S.neq} activos</div>
        <div style={{display:"flex",gap:6}}>
          {[{k:"hrs",l:"Horas ↓"},{k:"ev",l:"Eventos ↓"},{k:"hi",l:"HI ↑"},{k:"mttr",l:"MTTR ↓"}].map(s=>(
            <button key={s.k} onClick={()=>setSortBy(s.k)} style={{padding:"4px 10px",borderRadius:6,border:`1px solid ${sortBy===s.k?C.tq:C.border2}`,background:sortBy===s.k?`${C.tq}12`:C.w,fontSize:10,fontWeight:600,cursor:"pointer",color:sortBy===s.k?C.tq:C.txtM,fontFamily:bc}}>{s.l}</button>
          ))}
        </div>
      </div>
      <table style={{width:"100%",borderCollapse:"collapse",fontSize:11}}>
        <TH cols={["","Equipo","Categoría","Eventos","Horas perdidas","MTTR (h)","Disponibilidad","HI","Estado"]}/>
        <tbody>{sorted.map((e,i)=>{const hi=e.hi;return(
          <tr key={i} onClick={()=>onSelect(e)} style={{borderBottom:`1px solid ${C.border2}`,cursor:"pointer",transition:"background 0.1s"}} onMouseEnter={ev=>ev.currentTarget.style.background=C.cream} onMouseLeave={ev=>ev.currentTarget.style.background=""}>
            <td style={{padding:"10px 6px"}}><Sem v={hi}/></td>
            <td style={{padding:"10px 10px",fontWeight:600,color:C.txt}}>{e.t}</td>
            <td style={{padding:"10px 10px"}}><Badge color={C.tq}>{e.c}</Badge></td>
            <td style={{padding:"10px 10px",fontFamily:mn}}>{e.ev.toLocaleString()}</td>
            <td style={{padding:"10px 10px",fontFamily:mn,color:e.hrs>5000?C.red:e.hrs>2000?C.amb:C.txt,fontWeight:600}}>{fmtH(e.hrs)}</td>
            <td style={{padding:"10px 10px",fontFamily:mn}}>{e.mttr.toFixed(1)}</td>
            <td style={{padding:"10px 10px"}}>
              <div style={{display:"flex",alignItems:"center",gap:6}}>
                <div style={{width:50,height:5,borderRadius:3,background:C.cream2,overflow:"hidden"}}><div style={{width:`${Math.max(0,e.disp)}%`,height:"100%",borderRadius:3,background:e.disp>=80?C.grn:e.disp>=60?C.amb:C.red}}/></div>
                <span style={{fontSize:10,fontFamily:mn,color:e.disp>=80?C.grn:e.disp>=60?C.amb:C.red}}>{e.disp}%</span>
              </div>
            </td>
            <td style={{padding:"10px 10px"}}><span style={{fontFamily:mn,fontWeight:700,fontSize:13,color:hiC(hi)}}>{hi}</span></td>
            <td style={{padding:"10px 10px"}}><Badge color={hiC(hi)}>{hiL(hi)}</Badge></td>
          </tr>);})}</tbody>
      </table>
    </Card>
  </div>);
}

// ═══ EQUIPO DETAIL ═══
function EquipoView({equipo:e,onBack}){
  const hi=calcHI(e);
  const [sec,setSec]=useState("resumen");
  const modos=Object.entries(e.mf).map(([n,v])=>({name:n.length>30?n.slice(0,30)+"…":n,full:n,value:v}));
  const tipos=Object.entries(e.tp).map(([n,v])=>({name:n,value:v}));
  const totalModos=modos.reduce((s,m)=>s+m.value,0);

  const secs=[{i:"resumen",l:"Resumen"},{i:"fallas",l:"Modos de falla"},{i:"tendencia",l:"Tendencia mensual"},{i:"tipos",l:"Tipos detención"},{i:"diag",l:"Diagnóstico IA"}];

  return(<div style={{display:"flex",gap:0}}>
    {/* Sub-sidebar */}
    <div style={{width:200,background:C.w,borderRight:`1px solid ${C.border2}`,padding:"18px 0",flexShrink:0,borderRadius:"12px 0 0 12px"}}>
      <div style={{padding:"0 16px 16px",borderBottom:`1px solid ${C.border2}`}}>
        <button onClick={onBack} style={{border:"none",background:"none",cursor:"pointer",fontSize:11,color:C.tq,padding:0,marginBottom:10,fontFamily:bc,fontWeight:600}}>← FLOTA</button>
        <div style={{display:"flex",justifyContent:"center"}}><HIGauge value={hi} size={130}/></div>
        <div style={{fontSize:12,color:C.txtM,textAlign:"center",fontFamily:mn,marginTop:4}}>RUL: ~{Math.round(hi*2.5)} días</div>
      </div>
      <div style={{padding:"10px 0"}}>
        {secs.map(s=>(
          <button key={s.i} onClick={()=>setSec(s.i)} style={{display:"block",width:"100%",textAlign:"left",border:"none",cursor:"pointer",padding:"7px 16px",fontSize:11,fontWeight:sec===s.i?700:400,fontFamily:sec===s.i?bc:bw,color:sec===s.i?C.tq:C.txtM,background:sec===s.i?`${C.tq}08`:"transparent",borderLeft:sec===s.i?`2.5px solid ${C.tq}`:"2.5px solid transparent",transition:"all .12s"}}>{s.l}</button>
        ))}
      </div>
      <div style={{padding:"16px",borderTop:`1px solid ${C.border2}`,fontSize:10,color:C.txtH,fontFamily:mn}}>
        <div>{e.ev.toLocaleString()} eventos</div>
        <div>{fmtH(e.hrs)}</div>
        <div>MTTR: {e.mttr.toFixed(1)} hrs</div>
        <div>Disp: {e.disp}%</div>
      </div>
    </div>

    {/* Content */}
    <div style={{flex:1,padding:"22px 28px",minWidth:0}}>
      <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:16}}>
        <span style={{fontSize:13,fontWeight:700,fontFamily:rj,color:C.txt}}>{e.t}</span>
        <Badge color={C.tq}>{e.c}</Badge>
        <Badge color={hiC(hi)}>{hiL(hi)}</Badge>
      </div>

      {sec==="resumen"&&<div>
        <G cols={4}><KPI l="Eventos" v={e.ev.toLocaleString()} ic="📋"/><KPI l="Horas perdidas" v={fmtH(e.hrs)} color={C.red} ic="⏱"/><KPI l="MTTR" v={`${e.mttr.toFixed(1)}h`} ic="🔧"/><KPI l="Disponibilidad" v={`${e.disp}%`} color={e.disp>=80?C.grn:e.disp>=60?C.amb:C.red} ic="⚡"/></G>
        <G cols={2} mt={16}>
          <Card>
            <div style={{fontSize:13,fontWeight:700,fontFamily:rj,color:C.txt2,marginBottom:10}}>Top modos de falla</div>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={modos.slice(0,6)} layout="vertical" margin={{left:110}}>
                <XAxis type="number" tick={{fontSize:9,fill:C.txtM,fontFamily:mn}} axisLine={false}/>
                <YAxis type="category" dataKey="name" tick={{fontSize:9,fill:C.txt2}} axisLine={false} width={110}/>
                <Tooltip formatter={v=>v.toLocaleString()} contentStyle={{borderRadius:8,border:`1px solid ${C.border}`,fontSize:11}}/><Bar dataKey="value" fill={C.acc} radius={[0,4,4,0]}/>
              </BarChart>
            </ResponsiveContainer>
          </Card>
          <Card>
            <div style={{fontSize:13,fontWeight:700,fontFamily:rj,color:C.txt2,marginBottom:10}}>Tipos de detención</div>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart><Pie data={tipos} cx="50%" cy="50%" innerRadius={48} outerRadius={82} dataKey="value" paddingAngle={2} strokeWidth={0}>
                {tipos.map((_,i)=><Cell key={i} fill={CL[i%CL.length]}/>)}</Pie>
                <Tooltip formatter={v=>v.toLocaleString()} contentStyle={{borderRadius:8,border:`1px solid ${C.border}`,fontSize:11}}/><Legend iconType="circle" wrapperStyle={{fontSize:9,fontFamily:bw}}/></PieChart>
            </ResponsiveContainer>
          </Card>
        </G>
      </div>}

      {sec==="fallas"&&<div>
        <Card>
          <div style={{fontSize:14,fontWeight:700,fontFamily:rj,marginBottom:12}}>Análisis Pareto — Modos de falla</div>
          <table style={{width:"100%",borderCollapse:"collapse",fontSize:11}}>
            <TH cols={["#","Modo de falla","Eventos","% Total","Acumulado","Pareto"]}/>
            <tbody>{modos.map((m,i)=>{const pct=(m.value/totalModos*100);const acum=modos.slice(0,i+1).reduce((s,x)=>s+x.value/totalModos*100,0);return(
              <tr key={i} style={{borderBottom:`1px solid ${C.border2}`}}>
                <td style={{padding:"9px 10px",fontFamily:mn,color:C.txtH}}>{i+1}</td>
                <td style={{padding:"9px 10px",fontWeight:500}}>{m.full}</td>
                <td style={{padding:"9px 10px",fontFamily:mn,fontWeight:600}}>{m.value.toLocaleString()}</td>
                <td style={{padding:"9px 10px"}}><div style={{display:"flex",alignItems:"center",gap:5}}><div style={{width:60,height:5,borderRadius:3,background:C.cream2,overflow:"hidden"}}><div style={{width:`${Math.min(pct,100)}%`,height:"100%",borderRadius:3,background:C.tq}}/></div><span style={{fontSize:9,fontFamily:mn,color:C.txtM}}>{pct.toFixed(1)}%</span></div></td>
                <td style={{padding:"9px 10px",fontFamily:mn,color:acum<=80?C.tq:C.txtH}}>{acum.toFixed(1)}%</td>
                <td style={{padding:"9px 10px"}}>{acum<=80&&<Badge color={C.red}>Top 80%</Badge>}</td>
              </tr>);})}</tbody>
          </table>
        </Card>
      </div>}

      {sec==="tendencia"&&<div>
        <Card>
          <div style={{fontSize:14,fontWeight:700,fontFamily:rj,marginBottom:12}}>Eventos y horas perdidas por mes</div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={e.ms}>
              <CartesianGrid strokeDasharray="3 3" stroke={C.border2}/>
              <XAxis dataKey="m" tick={{fontSize:9,fill:C.txtM,fontFamily:mn}} axisLine={false} interval={Math.max(0,Math.floor(e.ms.length/12)-1)}/>
              <YAxis yAxisId="hrs" tick={{fontSize:9,fill:C.txtM,fontFamily:mn}} axisLine={false} tickFormatter={v=>v>=1000?`${(v/1000).toFixed(0)}K`:v}/>
              <YAxis yAxisId="ev" orientation="right" tick={{fontSize:9,fill:C.txtM,fontFamily:mn}} axisLine={false}/>
              <Tooltip contentStyle={{borderRadius:8,border:`1px solid ${C.border}`,fontSize:11,fontFamily:mn}}/>
              <Bar yAxisId="hrs" dataKey="h" fill={C.red} radius={[3,3,0,0]} name="Horas" opacity={0.7}/>
              <Bar yAxisId="ev" dataKey="n" fill={C.tq} radius={[3,3,0,0]} name="Eventos"/>
              <Legend iconType="circle" wrapperStyle={{fontSize:10}}/>
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>}

      {sec==="tipos"&&<div>
        <Card>
          <div style={{fontSize:14,fontWeight:700,fontFamily:rj,marginBottom:12}}>Detenciones por tipo</div>
          <table style={{width:"100%",borderCollapse:"collapse",fontSize:11}}>
            <TH cols={["Tipo","Descripción","Eventos","% Total"]}/>
            <tbody>{tipos.map((t,i)=>{const desc={"DONP":"Det. Operacional No Programada","DDL":"Det. por Disponibilidad Línea","MCM":"Mant. Correctivo Mecánico","MP":"Mant. Programado","DO":"Det. Operacional","MCI":"Mant. Correctivo Instrumentación","MCE":"Mant. Correctivo Eléctrico","DCE":"Det. Causa Externa"}[t.name]||t.name;return(
              <tr key={i} style={{borderBottom:`1px solid ${C.border2}`}}>
                <td style={{padding:"9px 10px"}}><Badge color={CL[i%CL.length]}>{t.name}</Badge></td>
                <td style={{padding:"9px 10px",color:C.txtM}}>{desc}</td>
                <td style={{padding:"9px 10px",fontFamily:mn,fontWeight:600}}>{t.value.toLocaleString()}</td>
                <td style={{padding:"9px 10px",fontFamily:mn,color:C.txtM}}>{(t.value/e.ev*100).toFixed(1)}%</td>
              </tr>);})}</tbody>
          </table>
        </Card>
      </div>}

      {sec==="diag"&&<div>
        <Card style={{borderLeft:`3px solid ${C.acc}`,borderRadius:0,paddingLeft:20}}>
          <div style={{fontSize:14,fontWeight:700,fontFamily:rj,marginBottom:10,color:C.acc}}>Diagnóstico RAM — {e.t}</div>
          <div style={{fontSize:12,color:C.txtM,lineHeight:1.8}}>
            <p style={{marginBottom:12}}><strong style={{color:C.txt}}>Equipo:</strong> {e.t} · <strong>Categoría:</strong> {e.c} · <strong>HI:</strong> <span style={{color:hiC(hi),fontWeight:700}}>{hi} ({hiL(hi)})</span></p>
            <p style={{marginBottom:12}}><strong style={{color:C.txt}}>Hallazgos principales:</strong></p>
            <ul style={{paddingLeft:18,marginBottom:12}}>
              <li>Disponibilidad: <strong style={{color:e.disp>=80?C.grn:e.disp>=60?C.amb:C.red}}>{e.disp}%</strong> — {e.disp<60?"Crítica, requiere intervención urgente":e.disp<80?"Por debajo del target, revisar plan de mantenimiento":"Dentro de rango aceptable"}</li>
              <li>MTTR promedio: <strong>{e.mttr.toFixed(1)} hrs</strong> — {e.mttr>10?"Elevado, investigar causa raíz de tiempos extensos":e.mttr>5?"Moderado":"Aceptable"}</li>
              <li>Total: <strong>{e.ev.toLocaleString()} detenciones</strong> con <strong style={{color:C.red}}>{fmtH(e.hrs)}</strong> acumuladas</li>
              <li>Modo de falla dominante: <strong style={{color:C.acc}}>{modos[0]?.full}</strong> ({modos[0]?.value} eventos, {(modos[0]?.value/e.ev*100).toFixed(1)}% del total)</li>
              {modos[1]&&<li>Segundo modo: <strong>{modos[1].full}</strong> ({modos[1].value} eventos)</li>}
            </ul>
            <p style={{marginBottom:12}}><strong style={{color:C.txt}}>Recomendaciones:</strong></p>
            <ul style={{paddingLeft:18}}>
              {e.disp<60&&<li style={{color:C.red,fontWeight:600}}>URGENTE: Disponibilidad bajo 60%. Programar auditoría de causa raíz y plan de intervención inmediata.</li>}
              {e.mttr>10&&<li>Reducir MTTR: Investigar tiempos de detención prolongados. Evaluar disponibilidad de repuestos y procedimientos de mantención.</li>}
              {modos[0]?.full==="PRESENCIA METAL"&&<li>Instalar/mejorar detector de metales upstream. Evaluar origen de contaminación metálica en el flujo.</li>}
              {modos[0]?.full==="ENCLAVAMIENTO"&&<li>Revisar lógica de enclavamientos PLC. Evaluar si las condiciones de trip son correctas o requieren ajuste.</li>}
              {modos[0]?.full==="SOBRECARGA MINERAL"&&<li>Optimizar control de alimentación. Implementar control predictivo de carga basado en tendencia.</li>}
              {modos[0]?.full?.includes("DESALINEAMIENTO")&&<li>Verificar alineación de cinta con láser. Programar ajuste de polines guía y verificar tensión.</li>}
              <li>Implementar monitoreo continuo de condición (vibración + temperatura) para detección temprana.</li>
              <li>Establecer frecuencia de inspección operacional basada en P-F interval del modo dominante.</li>
            </ul>
          </div>
        </Card>
      </div>}
    </div>
  </div>);
}

// ═══ APP ═══
export default function App(){
  const [selected,setSelected]=useState(null);
  return(
    <div style={{minHeight:"100vh",background:C.bg,color:C.txt}}>
      <div style={{background:C.nav,borderBottom:`1px solid ${C.navB}`,padding:"0 28px",height:52,display:"flex",alignItems:"center",justifyContent:"space-between",position:"sticky",top:0,zIndex:100}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{width:8,height:8,borderRadius:"50%",background:C.acc}}/>
          <span style={{fontSize:16,fontWeight:700,color:"#EAF5F2",fontFamily:rj,letterSpacing:"1px"}}>RAM AUDIT</span>
          <span style={{fontSize:11,color:"#6A8880",fontFamily:bc}}>CIRCUITO PEBBLES & FASE 3</span>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:14}}>
          <span style={{fontSize:10,color:C.acc,fontFamily:mn}}>{S.ev.toLocaleString()} eventos · {S.neq} equipos</span>
          <span style={{fontSize:10,color:"#6A8880",fontFamily:mn}}>{S.per}</span>
        </div>
      </div>
      <div style={{maxWidth:1280,margin:"0 auto",padding:"24px 24px"}}>
        {selected?<EquipoView equipo={selected} onBack={()=>setSelected(null)}/>:<FleetView onSelect={setSelected}/>}
      </div>
      <div style={{textAlign:"center",padding:"20px",fontSize:10,color:C.txtH,fontFamily:mn}}>
        RAM Consulting · PdM-IA · Datos: Detenciones Circuito Pebbles y Fase 3 · 2024-2025
      </div>
    </div>
  );
}
