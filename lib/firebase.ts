import {initializeApp,getApps,getApp} from "firebase/app";
import {getAuth} from "firebase/auth";
import {initializeFirestore,getFirestore,persistentLocalCache} from "firebase/firestore";
// Web config is public by design; Firestore rules protect the data
const fresh=!getApps().length;
const app=fresh?initializeApp({apiKey:"AIzaSyAqvdkoJmjQCfG0qAOA5cYuFibGvkwsELw",authDomain:"midnight-wear.firebaseapp.com",projectId:"midnight-wear",storageBucket:"midnight-wear.firebasestorage.app",messagingSenderId:"876143980541",appId:"1:876143980541:web:e74112838becb5efa27394"}):getApp();
export const auth=getAuth(app);
export const db=fresh?initializeFirestore(app,{localCache:persistentLocalCache()}):getFirestore(app);
