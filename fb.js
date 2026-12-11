/* Google sign-in + progress sync for Claude Exam Prep (Firebase project shared with Namaste SSC; own collection cx/{uid}). */
const SDK='https://www.gstatic.com/firebasejs/13.4.0/';
const CONFIG={apiKey:"AIzaSyDwMxRElptoxg4WQev_G9EI8yH1trJBf-k",authDomain:(location.hostname==="dikshit1435.github.io"?"dikshit1435.github.io":"ssc-cgl-plan.firebaseapp.com"),projectId:"ssc-cgl-plan",storageBucket:"ssc-cgl-plan.firebasestorage.app",messagingSenderId:"289624383365",appId:"1:289624383365:web:be02fef14c8810f6202eec"};
const RECAPTCHA_KEY='6LfcUUMuAAAAAILavBulyR9SyioOjfNhzae3QuMQ';
export async function connect(){
  if(!/github\.io$/.test(location.hostname))throw new Error('sign-in only on the live site');
  const [A,AU,FS]=await Promise.all([import(SDK+'firebase-app.js'),import(SDK+'firebase-auth.js'),import(SDK+'firebase-firestore.js')]);
  const app=A.initializeApp(CONFIG,'cx');
  try{const AC=await import(SDK+'firebase-app-check.js');AC.initializeAppCheck(app,{provider:new AC.ReCaptchaEnterpriseProvider(RECAPTCHA_KEY),isTokenAutoRefreshEnabled:true})}catch(e){}
  const auth=AU.getAuth(app);try{await AU.setPersistence(auth,AU.browserLocalPersistence)}catch(e){}
  const db=FS.getFirestore(app),prov=new AU.GoogleAuthProvider();prov.setCustomParameters({prompt:'select_account'});
  AU.getRedirectResult(auth).catch(()=>{});
  const user=u=>u&&{uid:u.uid,name:u.displayName||'',email:u.email||'',photo:u.photoURL||''};
  return{
    onUser:cb=>AU.onAuthStateChanged(auth,u=>cb(user(u))),
    async signIn(){try{await AU.signInWithPopup(auth,prov)}catch(e){if(/popup-blocked|operation-not-supported/.test(e.code||''))await AU.signInWithRedirect(auth,prov);else throw e}},
    signOut:()=>AU.signOut(auth),
    async load(uid){const s=await FS.getDoc(FS.doc(db,'cx',uid));return s.exists()?JSON.parse(s.data().progress||'{}'):null},
    save:(uid,p)=>FS.setDoc(FS.doc(db,'cx',uid),{progress:JSON.stringify(p),at:FS.serverTimestamp()})
  };
}
