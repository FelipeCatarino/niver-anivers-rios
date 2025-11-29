// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-analytics.js";
import { getFirestore, collection, addDoc, getDocs, doc, updateDoc, deleteDoc, getDoc, query, where } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAC060nRqF7D9_lV2qhDhCk1qQI0EwmrwE",
  authDomain: "niver-bela-vista.firebaseapp.com",
  projectId: "niver-bela-vista",
  storageBucket: "niver-bela-vista.firebasestorage.app",
  messagingSenderId: "843134516995",
  appId: "1:843134516995:web:cc3e7d653b4d5fb09f7336",
  measurementId: "G-CS9EG013ZR"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const db = getFirestore(app);

// CRUD Functions

// CREATE
export async function addChild({ name, parent, birthDate }) {
  const docRef = await addDoc(collection(db, "children"), {
    name,
    parent: parent || "",
    birthDate
  });
  return docRef.id;
}

// READ ALL
export async function getAllChildren() {
  const querySnapshot = await getDocs(collection(db, "children"));
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

// READ ONE
export async function getChildById(id) {
  const docRef = doc(db, "children", id);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() };
  } else {
    return null;
  }
}

// UPDATE
export async function updateChild(id, { name, parent, birthDate }) {
  const docRef = doc(db, "children", id);
  await updateDoc(docRef, {
    name,
    parent: parent || "",
    birthDate
  });
}

// DELETE
export async function deleteChild(id) {
  const docRef = doc(db, "children", id);
  await deleteDoc(docRef);
}

// SEARCH (by name or parent or birthDate)
export async function searchChildren({ name, date }) {
  let q = collection(db, "children");
  // Firestore não suporta OR direto, então faz busca básica por nome OU responsável OU data
  const all = await getAllChildren();
  return all.filter(child => {
    const nameMatch = name
      ? (child.name.toLowerCase().includes(name) ||
         (child.parent && child.parent.toLowerCase().includes(name)))
      : true;
    const dateMatch = date ? (child.birthDate.includes(date)) : true;
    return nameMatch && dateMatch;
  });
}