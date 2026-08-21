
import {useState} from "react"; import {Link,useNavigate} from "react-router-dom"; import {ShieldCheck,Eye,EyeOff} from "lucide-react"; import {API_BASE_URL} from "../services/api";
export default function Login(){
 const [identifier,setIdentifier]=useState("admin@iotguardian.local"),[password,setPassword]=useState("admin123"),[show,setShow]=useState(false),[remember,setRemember]=useState(true),[error,setError]=useState(""),nav=useNavigate();
 const submit=async e=>{e.preventDefault();setError("");try{const r=await fetch(API_BASE_URL+"/api/auth/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email:identifier,password})});const d=await r.json();if(!r.ok)throw Error(d.detail||"Login failed");localStorage.setItem("iotGuardianUser",JSON.stringify(d.user));if(remember)localStorage.setItem("iotGuardianRemember","1");nav("/dashboard")}catch(x){setError(x.message)}};
 return <div className="auth-page"><form className="auth-card" onSubmit={submit}>
 <div className="auth-logo"><ShieldCheck size={42}/><h1>IoT Guardian</h1><p>ML-Based Home Network Anomaly Detector</p></div>
 <h2>Welcome back</h2><p>Securely sign in to monitor your home IoT network.</p>
 <label>Username / Email<input required value={identifier} onChange={e=>setIdentifier(e.target.value)} placeholder="Email address"/></label>
 <label>Password<div style={{position:"relative"}}><input required type={show?"text":"password"} value={password} onChange={e=>setPassword(e.target.value)} style={{width:"100%",paddingRight:40}} placeholder="Password"/><button type="button" className="icon-eye" onClick={()=>setShow(!show)}>{show?<EyeOff size={16}/>:<Eye size={16}/>}</button></div></label>
 <div className="auth-options"><label><input type="checkbox" checked={remember} onChange={e=>setRemember(e.target.checked)}/> Remember me</label><Link className="auth-link" to="/forgot-password">Forgot Password?</Link></div>
 {error&&<div className="error-box">{error}</div>}<button className="btn primary full">Sign In</button>
 <div className="auth-demo">Demo: <b>admin@iotguardian.local</b> / <b>admin123</b></div>
 <p style={{textAlign:"center"}}>New user? <Link to="/signup">Create Account</Link></p>
 </form></div>
}
