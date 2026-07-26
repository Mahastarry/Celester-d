import { Client, Account, Databases, Storage, ID, OAuthProvider, Query } from 'appwrite';
import { 
  auth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  firebaseSignOut, 
  updateProfile,
  googleProvider,
  signInWithPopup,
  db,
  doc,
  setDoc,
  deleteDoc as deleteDocFirebase,
  collection,
  getDocs,
  getDoc,
  query,
  where
} from './firebase';

const VITE_APPWRITE_ENDPOINT = import.meta.env.VITE_APPWRITE_ENDPOINT || 'https://cloud.appwrite.io/v1';
const VITE_APPWRITE_PROJECT_ID = import.meta.env.VITE_APPWRITE_PROJECT_ID || '';
export const DATABASE_ID = import.meta.env.VITE_APPWRITE_DATABASE_ID || 'celeste-db';
export const IS_PLACEHOLDER = !VITE_APPWRITE_PROJECT_ID;

// Initialize Appwrite Client
export const client = new Client();
client.setEndpoint(VITE_APPWRITE_ENDPOINT);
if (VITE_APPWRITE_PROJECT_ID) {
  client.setProject(VITE_APPWRITE_PROJECT_ID);
}

// Restore active session JWT from in-memory if available in the future
// Firebase Auth handles our primary session restoration automatically

export const account = new Account(client);
export const databases = new Databases(client);
export const storage = new Storage(client);


// --- Anti-Spam Rate Limiting ---
const rateLimits: Record<string, number[]> = {
  applications: [],
  messages: [],
  notifications: []
};

function checkRateLimit(type: 'applications' | 'messages' | 'notifications', limit: number, windowMs: number): boolean {
  const now = Date.now();
  const timestamps = rateLimits[type].filter(t => now - t < windowMs);
  rateLimits[type] = timestamps;
  if (timestamps.length >= limit) {
    return false;
  }
  rateLimits[type].push(now);
  return true;
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export function handleAppwriteError(error: unknown, operationType: OperationType, path: string | null) {
  console.warn(`[Appwrite SDK] Operation ${operationType} on ${path || 'unknown'} failed:`, error);
}

const DEFAULT_HIGHLIGHTS = [
  // Journals
  {
    id: 'journal-nature',
    category: 'journals',
    title: 'Nature',
    publisher: 'Springer Nature',
    field: 'Multidisciplinary Sciences',
    impactFactor: '64.8',
    ranking: 'Ranked #1 globally',
    logoText: 'N',
    logoBg: 'bg-gradient-to-tr from-rose-500 to-amber-500',
    badges: ['Featured', 'Highly Cited'],
    description: "The world's leading multidisciplinary science journal, publishing the finest peer-reviewed research across all fields of science and technology.",
    link: 'https://www.nature.com',
    stats: { hIndex: '1,274', issuesPerYear: '51' }
  },
  {
    id: 'journal-science',
    category: 'journals',
    title: 'Science',
    publisher: 'American Association for the Advancement of Science',
    field: 'Multidisciplinary Sciences',
    impactFactor: '56.9',
    ranking: 'Ranked #2 globally',
    logoText: 'S',
    logoBg: 'bg-gradient-to-tr from-purple-600 to-indigo-500',
    badges: ["Editor's Pick", 'Highly Cited'],
    description: 'The premier weekly journal of global scientific research, offering peer-reviewed research, science news, and commentary.',
    link: 'https://www.science.org',
    stats: { hIndex: '1,120', issuesPerYear: '51' }
  },
  {
    id: 'journal-ieee-access',
    category: 'journals',
    title: 'IEEE Access',
    publisher: 'IEEE',
    field: 'Engineering & Computer Science',
    impactFactor: '3.4',
    ranking: 'Top multidisciplinary engineering journal',
    logoText: 'IA',
    logoBg: 'bg-gradient-to-tr from-blue-600 to-teal-500',
    badges: ['Open Access', 'Engineering'],
    description: 'A multidisciplinary, applications-oriented, all-electronic archival journal, continuously publishing high-quality open access articles.',
    link: 'https://ieeeaccess.ieee.org',
    stats: { hIndex: '190', issuesPerYear: 'Continuous' }
  },
  {
    id: 'journal-lancet',
    category: 'journals',
    title: 'The Lancet',
    publisher: 'Elsevier',
    field: 'Clinical Medicine',
    impactFactor: '98.4',
    ranking: 'Ranked #1 in Medicine',
    logoText: 'TL',
    logoBg: 'bg-gradient-to-tr from-emerald-600 to-teal-500',
    badges: ['Highly Cited', 'Global Health'],
    description: "One of the world's oldest and best-known general medical journals, publishing pioneering research with a strong focus on global health.",
    link: 'https://www.thelancet.com',
    stats: { hIndex: '810', issuesPerYear: '52' }
  },
  {
    id: 'journal-acm-computing-surveys',
    category: 'journals',
    title: 'ACM Computing Surveys',
    publisher: 'Association for Computing Machinery',
    field: 'Computer Science',
    impactFactor: '16.6',
    ranking: 'Ranked #1 in Computer Science Reviews',
    logoText: 'CS',
    logoBg: 'bg-gradient-to-tr from-cyan-600 to-blue-500',
    badges: ['Comprehensive', 'CS Standard'],
    description: 'Publishes comprehensive, structured surveys and tutorials that provide an entry point and roadmap to computer science research.',
    link: 'https://dl.acm.org/journal/csur',
    stats: { hIndex: '165', issuesPerYear: '12' }
  },
  {
    id: 'journal-cell',
    category: 'journals',
    title: 'Cell',
    publisher: 'Cell Press (Elsevier)',
    field: 'Biochemistry & Molecular Biology',
    impactFactor: '66.8',
    ranking: 'Ranked #1 in Cell Biology',
    logoText: 'C',
    logoBg: 'bg-gradient-to-tr from-orange-600 to-red-500',
    badges: ['Highly Cited', 'Biology'],
    description: 'Publishes peer-reviewed research articles in experimental biology, representing breakthrough discoveries of high significance.',
    link: 'https://www.cell.com',
    stats: { hIndex: '750', issuesPerYear: '24' }
  },
  {
    id: 'journal-nature-communications',
    category: 'journals',
    title: 'Nature Communications',
    publisher: 'Springer Nature',
    field: 'Multidisciplinary Sciences',
    impactFactor: '14.7',
    ranking: 'Top tier open-access multidisciplinary research',
    logoText: 'NC',
    logoBg: 'bg-gradient-to-tr from-pink-500 to-rose-500',
    badges: ['Open Access', 'Highly Cited'],
    description: 'An open-access journal that publishes high-quality research from all areas of the natural sciences, physics, chemistry, and biology.',
    link: 'https://www.nature.com/ncomms',
    stats: { hIndex: '430', issuesPerYear: 'Continuous' }
  },
  {
    id: 'journal-ieee-tnnls',
    category: 'journals',
    title: 'IEEE Transactions on Neural Networks and Learning Systems',
    publisher: 'IEEE Computational Intelligence Society',
    field: 'Machine Learning & Neural Networks',
    impactFactor: '10.4',
    ranking: 'Ranked #1 in Neural Systems Theory',
    logoText: 'TNNLS',
    logoBg: 'bg-gradient-to-tr from-blue-800 to-indigo-800',
    badges: ['AI Landmark', 'Neural Systems'],
    description: 'Focuses on the science, technology, and applications of neural networks and learning systems, leading in AI algorithmic theory.',
    link: 'https://ieeexplore.ieee.org/xpl/RecentIssue.jsp?punumber=5962385',
    stats: { hIndex: '280', issuesPerYear: '12' }
  },
  {
    id: 'journal-advanced-materials',
    category: 'journals',
    title: 'Advanced Materials',
    publisher: 'Wiley-VCH',
    field: 'Materials Science',
    impactFactor: '27.4',
    ranking: 'Ranked #1 in Materials Sciences',
    logoText: 'AM',
    logoBg: 'bg-gradient-to-tr from-amber-600 to-yellow-500',
    badges: ['Materials Science', 'High Impact'],
    description: 'A premier journal in materials science, publishing communications, reviews, and feature articles on groundbreaking experimental material technologies.',
    link: 'https://onlinelibrary.wiley.com/journal/15214095',
    stats: { hIndex: '490', issuesPerYear: '48' }
  },
  {
    id: 'journal-plos-one',
    category: 'journals',
    title: 'PLOS ONE',
    publisher: 'Public Library of Science',
    field: 'Multidisciplinary Sciences',
    impactFactor: '3.7',
    ranking: 'Pioneering open science index',
    logoText: 'P1',
    logoBg: 'bg-gradient-to-tr from-slate-600 to-zinc-500',
    badges: ['Open Science', 'Peer Reviewed'],
    description: 'A peer-reviewed open access scientific journal covering primary research from any discipline within science, medicine, and engineering.',
    link: 'https://journals.plos.org/plosone/',
    stats: { hIndex: '390', issuesPerYear: 'Continuous' }
  },
  {
    id: 'journal-jmlr',
    category: 'journals',
    title: 'Journal of Machine Learning Research',
    publisher: 'JMLR, Inc.',
    field: 'Artificial Intelligence & Machine Learning',
    impactFactor: '8.5',
    ranking: 'Ranked #1 in Machine Learning Open Access',
    logoText: 'JMLR',
    logoBg: 'bg-gradient-to-tr from-violet-600 to-purple-800',
    badges: ['Open Access', 'AI Benchmark'],
    description: 'Provides an international forum for the electronic publication of high-quality scholarly articles in all areas of machine learning.',
    link: 'https://www.jmlr.org',
    stats: { hIndex: '210', issuesPerYear: 'Continuous' }
  },
  {
    id: 'journal-proc-ieee',
    category: 'journals',
    title: 'Proceedings of the IEEE',
    publisher: 'IEEE',
    field: 'Electrical Engineering & Computer Science',
    impactFactor: '20.6',
    ranking: 'Ranked #1 in Electrical Engineering',
    logoText: 'IEEE',
    logoBg: 'bg-gradient-to-tr from-sky-600 to-blue-700',
    badges: ['Highly Cited', 'Engineering Standard'],
    description: 'The leading journal to provide in-depth review, survey, and tutorial coverage of the technical developments in electrical and computer engineering.',
    link: 'https://ieeexplore.ieee.org',
    stats: { hIndex: '310', issuesPerYear: '12' }
  },
  {
    id: 'journal-nature-medicine',
    category: 'journals',
    title: 'Nature Medicine',
    publisher: 'Springer Nature',
    field: 'Biomedical Science & Clinical Research',
    impactFactor: '82.9',
    ranking: 'Ranked #1 in Biomedical Research',
    logoText: 'NM',
    logoBg: 'bg-gradient-to-tr from-red-600 to-rose-500',
    badges: ['Featured', 'Biomedical'],
    description: 'Publishes the latest and most exciting advances in biomedical research, focusing on translational and clinical aspects.',
    link: 'https://www.nature.com/nm',
    stats: { hIndex: '540', issuesPerYear: '12' }
  },

  // Books
  {
    id: 'book-deep-learning',
    category: 'books',
    title: 'Deep Learning',
    authors: 'Ian Goodfellow, Yoshua Bengio, Aaron Courville',
    publisher: 'MIT Press',
    rating: '4.8',
    year: '2016',
    coverUrl: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&q=80&w=300',
    badges: ['Classic Textbook', 'Highly Cited'],
    description: 'Widely regarded as the definitive textbook on deep learning, covering mathematical and conceptual backgrounds, deep networks, and advanced research.',
    citations: '48,000+',
    link: 'https://www.deeplearningbook.org/',
    doi: 'ISBN: 9780262035613'
  },
  {
    id: 'book-sicp',
    category: 'books',
    title: 'Structure and Interpretation of Computer Programs',
    authors: 'Harold Abelson, Gerald Jay Sussman',
    publisher: 'MIT Press',
    rating: '4.9',
    year: '1996',
    coverUrl: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=300',
    badges: ['Masterpiece', 'Recommended'],
    description: 'A classic computational philosophy textbook explaining the engineering of programming languages, abstraction, and modularity using Scheme.',
    citations: '12,000+',
    link: 'https://mitpress.mit.edu/9780262543231/structure-and-interpretation-of-computer-programs/',
    doi: 'ISBN: 9780262543231'
  },
  {
    id: 'book-maladies',
    category: 'books',
    title: 'The Emperor of All Maladies',
    authors: 'Siddhartha Mukherjee',
    publisher: 'Scribner',
    rating: '4.8',
    year: '2010',
    coverUrl: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&q=80&w=300',
    badges: ['Pulitzer Winner', 'Bestseller'],
    description: 'A magnificent, deeply humane "biography" of cancer, from its first documented appearances in history to modern genetic and immunotherapy breakthroughs.',
    citations: 'Pulitzer Prize',
    link: 'https://books.google.com/books?id=p4j6_VIszKEC',
    doi: 'ISBN: 9781439170915'
  },
  {
    id: 'book-geb',
    category: 'books',
    title: 'Gödel, Escher, Bach: An Eternal Golden Braid',
    authors: 'Douglas Hofstadter',
    publisher: 'Basic Books',
    rating: '4.7',
    year: '1979',
    coverUrl: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&q=80&w=300',
    badges: ["Editor's Choice", 'Mind-Bending'],
    description: 'An exploration of how cognition, formal systems, and self-reference emerge from formal rules, exploring commonalities across math, art, and music.',
    citations: 'Pulitzer Prize',
    link: 'https://books.google.com/books?id=aF9mDwAAQBAJ',
    doi: 'ISBN: 9780465026562'
  },

  // Papers
  {
    id: 'paper-attention',
    category: 'papers',
    title: 'Attention Is All You Need',
    authors: 'A. Vaswani, N. Shazeer, N. Parmar, J. Uszkoreit, et al.',
    conference: 'NeurIPS 2017',
    year: '2017',
    field: 'NLP & AI',
    badges: ['Foundational', 'Highly Cited'],
    description: 'We propose a new simple network architecture, the Transformer, based solely on attention mechanisms, dispensing with recurrence and convolutions entirely. This model achieves superior translation quality and is significantly faster to train.',
    citations: '105,000+',
    link: 'https://arxiv.org/abs/1706.03762',
    doi: 'arXiv:1706.03762'
  },
  {
    id: 'paper-imagenet',
    category: 'papers',
    title: 'ImageNet Classification with Deep Convolutional Networks',
    authors: 'Alex Krizhevsky, Ilya Sutskever, Geoffrey E. Hinton',
    conference: 'NIPS 2012',
    year: '2012',
    field: 'Computer Vision & AI',
    badges: ['AI Revolution', 'Highly Cited'],
    description: 'We trained a large, deep convolutional neural network to classify the 1.2 million high-resolution images in the ImageNet LSVRC-2010 contest into 1000 different classes, setting off the modern deep learning boom in computer vision.',
    citations: '160,000+',
    link: 'https://papers.nips.cc/paper/2012/hash/c3967301555157c93c16942e587e58a9-Abstract.html',
    doi: 'NeurIPS:2012'
  },
  {
    id: 'paper-rsa',
    category: 'papers',
    title: 'A Method for Obtaining Digital Signatures and Public-Key Cryptosystems',
    authors: 'R.L. Rivest, A. Shamir, L. Adleman',
    conference: 'Communications of the ACM',
    year: '1978',
    field: 'Cryptography',
    badges: ['Turing Award', 'Pioneering'],
    description: 'An encryption method is presented with the novel property that publicly revealing an encryption key does not thereby reveal the corresponding decryption key. This provides a secure digital signature and public-key cryptosystem.',
    citations: '32,000+',
    link: 'https://dl.acm.org/doi/10.1145/359171.359176',
    doi: 'doi:10.1145/359171.359176'
  },
  {
    id: 'paper-bitcoin',
    category: 'papers',
    title: 'Bitcoin: A Peer-to-Peer Electronic Cash System',
    authors: 'Satoshi Nakamoto',
    conference: 'Whitepaper',
    year: '2008',
    field: 'Decentralized Systems',
    badges: ['Revolutionary', 'Trending'],
    description: 'A purely peer-to-peer version of electronic cash would allow online payments to be sent directly from one party to another without going through a financial institution, introducing the concept of the blockchain ledger.',
    citations: '28,000+',
    link: 'https://bitcoin.org/bitcoin.pdf',
    doi: 'Bitcoin Whitepaper'
  }
];

export const DEFAULT_PROJECTS: any[] = [];

// In-Memory Cache system to ensure instant loading, offline durability and hybrid fallback capability without permanent disk storage
const inMemoryCache = new Map<string, any>();

const getCache = (key: string, defaultValue: any[] = []): any[] => {
  if (key === 'curated_highlights') {
    defaultValue = DEFAULT_HIGHLIGHTS;
  } else if (key === 'projects') {
    defaultValue = DEFAULT_PROJECTS;
  }
  const cached = inMemoryCache.get(`celeste_cache_${key}`);
  if (cached) {
    return cached;
  }
  try {
    const local = localStorage.getItem(`celeste_cache_${key}`);
    if (local) {
      const parsed = JSON.parse(local);
      if (Array.isArray(parsed)) {
        inMemoryCache.set(`celeste_cache_${key}`, parsed);
        return parsed;
      }
    }
  } catch (e) {
    console.warn("[getCache] localStorage read failed:", e);
  }
  return defaultValue;
};

const setCache = (key: string, data: any[]) => {
  inMemoryCache.set(`celeste_cache_${key}`, data);
  try {
    localStorage.setItem(`celeste_cache_${key}`, JSON.stringify(data));
  } catch (e) {
    console.warn("[setCache] localStorage write failed:", e);
  }
};

// Ensure there is always an active Appwrite session (anonymous session fallback)
async function ensureAppwriteSession() {
  if (IS_PLACEHOLDER) return;
  try {
    await account.get();
  } catch (err) {
    try {
      await account.createAnonymousSession();
      console.log("[Appwrite Session] Anonymous session created successfully.");
    } catch (sessionErr) {
      console.warn("[Appwrite Session] Failed to create anonymous session:", sessionErr);
    }
  }
}

// Generic helper to save doc to Appwrite Databases and Sync to Cache
async function saveDoc(collectionName: string, id: string, data: any) {
  const currentUserId = getCurrentUserId();
  const dataWithUser = { ...data };
  if (currentUserId) {
    dataWithUser.firebaseUid = currentUserId;
    if (!dataWithUser.userId) {
      dataWithUser.userId = currentUserId;
    }
  }

  const cache = getCache(collectionName);
  const existing = cache.find(item => item.id === id) || {};
  const updatedCache = cache.filter(item => item.id !== id);
  const mergedData = { ...existing, ...dataWithUser };
  updatedCache.push({ ...mergedData, id });
  setCache(collectionName, updatedCache);

  if (IS_PLACEHOLDER) {
    try {
      await setDoc(doc(db, collectionName, id), mergedData);
      console.log(`[Firestore Save Success] Saved document ${id} to collection ${collectionName}.`);
    } catch (e) {
      console.warn(`[Firestore Save Fallback Error] Failed to save document ${id} to ${collectionName}:`, e);
    }
    return;
  }

  try {
    await ensureAppwriteSession();
    try {
      await databases.getDocument(DATABASE_ID, collectionName, id);
      const response = await databases.updateDocument(DATABASE_ID, collectionName, id, mergedData);
      console.log(`[Appwrite Update Document Success] Database: ${DATABASE_ID}, Collection: ${collectionName}, Document ID: ${id}. Response:`, response);
    } catch (e: any) {
      const code = e?.code || e?.statusCode || e?.status;
      if (code === 404 || String(e).includes('not found') || String(e).includes('NotFound')) {
        const response = await databases.createDocument(DATABASE_ID, collectionName, id, mergedData);
        console.log(`[Appwrite Create Document Success] Database: ${DATABASE_ID}, Collection: ${collectionName}, Document ID: ${id}. Response:`, response);
      } else {
        throw e;
      }
    }
  } catch (err) {
    handleAppwriteError(err, OperationType.WRITE, `${collectionName}/${id}`);
    try {
      await setDoc(doc(db, collectionName, id), mergedData);
      console.log(`[Firestore Save Fallback Success] Saved document ${id} to collection ${collectionName} after Appwrite failure.`);
    } catch (fireErr) {
      console.warn(`[Firestore Fallback Failed] Failed to save document ${id} to ${collectionName}:`, fireErr);
    }
  }
}

// Generic helper to fetch docs from Appwrite Databases
async function fetchDocs(collectionName: string): Promise<any[]> {
  const currentUserId = getCurrentUserId();
  const isPublicCollection = [
    'curated_highlights',
    'projects',
    'journals',
    'books',
    'patents'
  ].includes(collectionName);

  const deletedKey = `celeste_deleted_${collectionName}`;
  let deletedList: string[] = [];
  try {
    const deletedStr = localStorage.getItem(deletedKey);
    if (deletedStr) {
      deletedList = JSON.parse(deletedStr);
    }
  } catch (e) {
    console.warn("Failed to parse deleted items list:", e);
  }

  if (IS_PLACEHOLDER) {
    let docs: any[] = [];
    try {
      const snapshot = await getDocs(collection(db, collectionName));
      docs = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
      
      // If the Firestore collection is empty and there are default items, seed them
      if (docs.length === 0) {
        let defaultValue: any[] = [];
        if (collectionName === 'curated_highlights') {
          defaultValue = DEFAULT_HIGHLIGHTS;
        } else if (collectionName === 'projects') {
          defaultValue = DEFAULT_PROJECTS;
        }
        
        // Filter out deleted items from default value before seeding
        defaultValue = defaultValue.filter(item => !deletedList.includes(item.id));
        
        if (defaultValue.length > 0) {
          await Promise.all(defaultValue.map(async (item) => {
            const docId = item.id || `doc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
            await setDoc(doc(db, collectionName, docId), { ...item, id: docId });
          }));
          const newSnapshot = await getDocs(collection(db, collectionName));
          docs = newSnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
        }
      }
      
      // Filter out deleted items
      docs = docs.filter(doc => !deletedList.includes(doc.id));
      setCache(collectionName, docs);
    } catch (e) {
      console.warn(`[Firestore Fetch Fallback Error] Failed to fetch collection ${collectionName} from Firestore, using cache:`, e);
      docs = getCache(collectionName).filter(doc => !deletedList.includes(doc.id));
    }

    return docs;
  }

  let appwriteDocs: any[] = [];
  try {
    await ensureAppwriteSession();
    const queries: any[] = [];
    const response = await databases.listDocuments(DATABASE_ID, collectionName, queries);
    appwriteDocs = response.documents.map((doc: any) => {
      const { $id, $createdAt, $updatedAt, $permissions, $databaseId, $collectionId, ...data } = doc;
      return { ...data, id: data.id || $id };
    });
    console.log(`[Appwrite Fetch Docs Success] Database: ${DATABASE_ID}, Collection: ${collectionName}. Retrieved ${appwriteDocs.length} records.`);
  } catch (err) {
    handleAppwriteError(err, OperationType.LIST, collectionName);
    try {
      console.log(`[Firestore Fetch Fallback] Attempting to fetch collection ${collectionName} from Firestore after Appwrite failure...`);
      const snapshot = await getDocs(collection(db, collectionName));
      appwriteDocs = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
    } catch (fireErr) {
      console.warn(`[Firestore Fetch Fallback Failed] Failed to fetch collection ${collectionName} from Firestore:`, fireErr);
    }
  }

  // ALWAYS merge database docs with the defaults/cache to prevent projects from disappearing,
  // while strictly ignoring any deleted item IDs.
  const cached = getCache(collectionName);
  const mergedMap = new Map();
  cached.forEach(item => {
    if (!deletedList.includes(item.id)) {
      mergedMap.set(item.id, item);
    }
  });
  appwriteDocs.forEach(item => {
    if (!deletedList.includes(item.id)) {
      mergedMap.set(item.id, item);
    }
  });
  const mergedList = Array.from(mergedMap.values());
  
  setCache(collectionName, mergedList);
  
  return mergedList;
}

// Generic helper to delete doc from Appwrite Databases
async function deleteDoc(collectionName: string, id: string) {
  // Register the deleted item in our registry to prevent re-merges on sync
  const deletedKey = `celeste_deleted_${collectionName}`;
  try {
    const deletedStr = localStorage.getItem(deletedKey);
    const deletedList: string[] = deletedStr ? JSON.parse(deletedStr) : [];
    if (!deletedList.includes(id)) {
      deletedList.push(id);
      localStorage.setItem(deletedKey, JSON.stringify(deletedList));
    }
  } catch (e) {
    console.warn("Failed to update deleted registry:", e);
  }

  const cache = getCache(collectionName);
  setCache(collectionName, cache.filter(item => item.id !== id));

  if (IS_PLACEHOLDER) {
    try {
      await deleteDocFirebase(doc(db, collectionName, id));
      console.log(`[Firestore Delete Success] Deleted document ${id} from collection ${collectionName}.`);
    } catch (e) {
      console.warn(`[Firestore Delete Fallback Error] Failed to delete document ${id} from ${collectionName}:`, e);
    }
    return;
  }

  try {
    await ensureAppwriteSession();
    await databases.deleteDocument(DATABASE_ID, collectionName, id);
  } catch (err) {
    handleAppwriteError(err, OperationType.DELETE, `${collectionName}/${id}`);
    try {
      await deleteDocFirebase(doc(db, collectionName, id));
      console.log(`[Firestore Delete Fallback Success] Deleted document ${id} from collection ${collectionName} after Appwrite failure.`);
    } catch (fireErr) {
      console.warn(`[Firestore Delete Fallback Failed] Failed to delete document ${id} from ${collectionName}:`, fireErr);
    }
  }
}

/**
 * Authentication Methods
 */

export function ensureSeededUsers() {
  // Mock seeding removed for production-ready Firebase Authentication migration
}

let inMemorySessionUser: any = null;

export function getCurrentUserId(): string | null {
  if (auth.currentUser) {
    return auth.currentUser.uid;
  }
  if (inMemorySessionUser) {
    return inMemorySessionUser.uid || inMemorySessionUser.id || null;
  }
  return null;
}

export async function signInWithEmail(email: string, password: string): Promise<any> {
  const sanitizedEmail = (email || '').trim().toLowerCase();
  try {
    const userCredential = await signInWithEmailAndPassword(auth, sanitizedEmail, password);
    const user = userCredential.user;
    
    const sessionUser = {
      uid: user.uid,
      displayName: user.displayName || user.email?.split('@')[0] || 'Scholar',
      email: user.email,
      photoURL: user.photoURL || '/default_avatar.jpg',
    };
    
    inMemorySessionUser = sessionUser;
    return sessionUser;
  } catch (error: any) {
    console.error("Firebase Email Sign-In Error:", error);
    throw error;
  }
}

export async function signInWithGoogle(): Promise<any> {
  try {
    const userCredential = await signInWithPopup(auth, googleProvider);
    const user = userCredential.user;
    
    const sessionUser = {
      uid: user.uid,
      displayName: user.displayName || user.email?.split('@')[0] || 'Scholar',
      email: user.email,
      photoURL: user.photoURL || '/default_avatar.jpg',
    };
    
    inMemorySessionUser = sessionUser;
    return sessionUser;
  } catch (error: any) {
    console.error("Firebase Google Sign-In Error:", error);
    throw error;
  }
}

export async function signUpWithEmail(email: string, password: string, name: string): Promise<any> {
  const sanitizedEmail = (email || '').trim().toLowerCase();
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, sanitizedEmail, password);
    const user = userCredential.user;
    
    // Set displayName
    try {
      await updateProfile(user, { displayName: name });
    } catch (profileError) {
      console.warn("Failed to set Firebase displayName:", profileError);
    }
    
    const sessionUser = {
      uid: user.uid,
      displayName: name,
      email: user.email,
      photoURL: '/default_avatar.jpg',
    };
    inMemorySessionUser = sessionUser;

    // Create Profile Document
    const profileData = {
      firebaseUid: user.uid,
      userId: user.uid, // backward compatibility
      name: name,
      email: user.email || sanitizedEmail,
      membership: "Explorer",
      membershipType: "Explorer",
      upiId: "",
      razorpayMe: "",
      createdAt: new Date().toISOString(),
      avatar: '/default_avatar.jpg',
      role: "Collaborator",
      isVerified: true,
      skills: ['Python', 'Data Science', 'Machine Learning'],
      reputationScore: 0
    };
    await saveUserProfile(user.uid, profileData);

    return sessionUser;
  } catch (error: any) {
    console.error("Firebase Email Sign-Up Error:", error);
    throw error;
  }
}

export async function appwriteSignOut(): Promise<void> {
  try {
    await firebaseSignOut(auth);
  } catch (err) {
    console.warn("Firebase signout failed:", err);
  }
  inMemorySessionUser = null;
}

/**
 * User Profile Operations
 */
export async function saveUserProfile(userId: string, data: any): Promise<void> {
  const profileData = { 
    ...data, 
    userId: userId, 
    firebaseUid: userId 
  };

  if (IS_PLACEHOLDER) {
    // Sync to local cache
    const cache = getCache('users');
    const updatedCache = cache.filter(u => u.id !== userId && u.userId !== userId && u.firebaseUid !== userId);
    updatedCache.push({ ...profileData, id: userId });
    setCache('users', updatedCache);
    inMemoryCache.set(`celeste_user_profile_${userId}`, { ...profileData, id: userId });
    try {
      await setDoc(doc(db, 'users', userId), profileData);
      console.log(`[Firestore Save User Profile] Success for user ${userId}.`);
    } catch (e) {
      console.warn("[Firestore userProfile save error]:", e);
    }
    return;
  }

  try {
    await ensureAppwriteSession();
    console.log("[saveUserProfile] Looking up profile for user by firebaseUid:", userId);
    const response = await databases.listDocuments(DATABASE_ID, 'users', [
      Query.equal('firebaseUid', userId)
    ]);

    if (response && response.documents && response.documents.length > 0) {
      const docId = response.documents[0].$id;
      console.log("[saveUserProfile] Found existing profile doc. Updating doc:", docId);
      await databases.updateDocument(DATABASE_ID, 'users', docId, profileData);
    } else {
      const responseLegacy = await databases.listDocuments(DATABASE_ID, 'users', [
        Query.equal('userId', userId)
      ]);
      if (responseLegacy && responseLegacy.documents && responseLegacy.documents.length > 0) {
        const docId = responseLegacy.documents[0].$id;
        await databases.updateDocument(DATABASE_ID, 'users', docId, profileData);
      } else {
        console.log("[saveUserProfile] No profile doc found. Creating new profile for user:", userId);
        await databases.createDocument(DATABASE_ID, 'users', userId, profileData);
      }
    }
  } catch (err) {
    console.warn("[Appwrite Write Error] userProfile:", err);
    try {
      await ensureAppwriteSession();
      await databases.createDocument(DATABASE_ID, 'users', userId, profileData);
    } catch (err2) {
      console.warn("[Appwrite Write Fallback Error] userProfile:", err2);
    }
  }

  // Sync to local cache
  const cache = getCache('users');
  const updatedCache = cache.filter(u => u.id !== userId && u.userId !== userId && u.firebaseUid !== userId);
  updatedCache.push({ ...profileData, id: userId });
  setCache('users', updatedCache);
  inMemoryCache.set(`celeste_user_profile_${userId}`, { ...profileData, id: userId });
}

export async function getUserProfile(userId: string): Promise<any | null> {
  if (IS_PLACEHOLDER) {
    try {
      const docVal = await getDoc(doc(db, 'users', userId));
      if (docVal.exists()) {
        const profile = docVal.data();
        inMemoryCache.set(`celeste_user_profile_${userId}`, { ...profile, id: userId });
        return { ...profile, id: userId };
      }
    } catch (e) {
      console.warn("[Firestore userProfile get error]:", e);
    }
    const cache = getCache('users');
    let found = cache.find(u => u.id === userId || u.userId === userId || u.firebaseUid === userId);
    if (!found) {
      const backup = inMemoryCache.get(`celeste_user_profile_${userId}`);
      if (backup) {
        found = backup;
      }
    }
    return found || null;
  }

  try {
    console.log("[getUserProfile] Querying user profile by firebaseUid:", userId);
    const response = await databases.listDocuments(DATABASE_ID, 'users', [
      Query.equal('firebaseUid', userId)
    ]);

    if (response && response.documents && response.documents.length > 0) {
      const docVal = response.documents[0];
      const userData = { ...docVal, id: docVal.firebaseUid || docVal.userId || docVal.$id };
      inMemoryCache.set(`celeste_user_profile_${userId}`, userData);
      console.log("[getUserProfile] Found profile in Appwrite:", userData);
      return userData;
    } else {
      // Try fallback to standard userId query for backwards compatibility/migration
      const responseLegacy = await databases.listDocuments(DATABASE_ID, 'users', [
        Query.equal('userId', userId)
      ]);
      if (responseLegacy && responseLegacy.documents && responseLegacy.documents.length > 0) {
        const docVal = responseLegacy.documents[0];
        const userData = { ...docVal, id: docVal.firebaseUid || docVal.userId || docVal.$id };
        inMemoryCache.set(`celeste_user_profile_${userId}`, userData);
        return userData;
      }
      console.log("[getUserProfile] No profile found in Appwrite for user:", userId);
    }
  } catch (err) {
    console.warn("[Appwrite Get Error] userProfile listDocuments failed, trying getDocument directly:", err);
    try {
      const docVal = await databases.getDocument(DATABASE_ID, 'users', userId);
      const userData = { ...docVal, id: docVal.$id };
      inMemoryCache.set(`celeste_user_profile_${userId}`, userData);
      return userData;
    } catch (err2) {
      console.warn("[Appwrite Get Error] userProfile getDocument also failed:", err2);
    }
  }

  const cache = getCache('users');
  let found = cache.find(u => u.id === userId || u.userId === userId || u.firebaseUid === userId);
  
  if (!found) {
    const backup = inMemoryCache.get(`celeste_user_profile_${userId}`);
    if (backup) {
      found = backup;
    }
  }
  return found || null;
}

/**
 * Project Operations
 */
export async function saveProjectToAppwrite(project: any): Promise<void> {
  if (IS_PLACEHOLDER) {
    const res = await fetch('/api/projects/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ project, userId: getCurrentUserId() })
    });
    if (!res.ok) {
      const { error } = await res.json();
      throw new Error(error || 'Failed to save project');
    }
    
    // Also update local cache so UI is responsive
    const cache = getCache('projects');
    const existing = cache.find(item => item.id === project.id) || {};
    const updatedCache = cache.filter(item => item.id !== project.id);
    updatedCache.push({ ...existing, ...project });
    setCache('projects', updatedCache);
  } else {
    await saveDoc('projects', project.id, project);
  }
}

export async function fetchProjectsFromAppwrite(): Promise<any[]> {
  return await fetchDocs('projects');
}

export async function fetchProjectById(id: string): Promise<any | null> {
  if (IS_PLACEHOLDER) {
    const cache = getCache('projects');
    return cache.find(p => p.id === id) || null;
  }

  try {
    const docVal = await databases.getDocument(DATABASE_ID, 'projects', id);
    return { ...docVal, id: docVal.$id };
  } catch (err) {
    console.warn("[Appwrite Fetch Error] projects id:", err);
  }

  const cache = getCache('projects');
  return cache.find(p => p.id === id) || null;
}

export async function updateProjectInAppwrite(id: string, data: any): Promise<void> {
  if (IS_PLACEHOLDER) {
    const cache = getCache('projects');
    const matched = cache.find(p => p.id === id) || {};
    const next = { ...matched, ...data, id };
    
    const res = await fetch('/api/projects/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ project: next, userId: getCurrentUserId() })
    });
    if (!res.ok) {
      const { error } = await res.json();
      throw new Error(error || 'Failed to update project');
    }
    
    setCache('projects', cache.map(item => item.id === id ? next : item));
  } else {
    const cache = getCache('projects');
    const matched = cache.find(p => p.id === id);
    if (matched) {
      const next = { ...matched, ...data, id };
      setCache('projects', cache.map(item => item.id === id ? next : item));
    }
    await saveDoc('projects', id, data);
  }
}

export async function deleteProjectFromAppwrite(projectId: string): Promise<void> {
  await deleteDoc('projects', projectId);
}

export async function deleteApplicationFromAppwrite(appId: string): Promise<void> {
  await deleteDoc('applications', appId);
}

export async function deleteTransactionFromAppwrite(txId: string): Promise<void> {
  await deleteDoc('transactions', txId);
}

/**
 * Applications
 */
export async function saveApplicationToAppwrite(appData: any): Promise<void> {
  if (!checkRateLimit('applications', 10, 60000)) {
    throw new Error('Rate limit exceeded: Too many applications submitted. Please wait a minute.');
  }

  if (IS_PLACEHOLDER) {
    const res = await fetch('/api/applications/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ application: appData, userId: getCurrentUserId() })
    });
    
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || 'Failed to save application');
    }
    
    // Also update local cache
    const cache = getCache('applications');
    const existing = cache.find(item => item.id === appData.id) || {};
    const updatedCache = cache.filter(item => item.id !== appData.id);
    updatedCache.push({ ...existing, ...appData });
    setCache('applications', updatedCache);
  } else {
    // For non-placeholder (real Appwrite), do standard dedup
    const currentUserId = auth.currentUser?.uid || getCurrentUserId() || appData.applicantId;
    const slotId = appData.slotId || 'default';
    const projectId = appData.projectId;
    
    if (currentUserId && projectId) {
      appData.applicationKey = `${currentUserId}_${projectId}_${slotId}`;
      const existingApps = await fetchDocs('applications');
      const existing = existingApps.find((a: any) => 
        (a.applicationKey === appData.applicationKey || 
         (a.applicantId === currentUserId && a.projectId === projectId && (a.slotId || 'default') === slotId)) &&
        a.id !== appData.id
      );
      
      if (existing) {
        const s = existing.status || '';
        const isRejectedOrExpired = s === 'Rejected' || s === 'REJECTED' || s === 'Expired' || s === 'EXPIRED';
        if (!isRejectedOrExpired) {
          throw new Error("You have already applied for this position.");
        }
      }
    }
    await saveDoc('applications', appData.id, appData);
  }
}

export async function fetchApplicationsFromAppwrite(): Promise<any[]> {
  const apps = await fetchDocs('applications');
  
  // Client-side 24-hour expiry check simulation
  const now = Date.now();
  const ONE_DAY_MS = 24 * 60 * 60 * 1000;
  
  let modified = false;
  const updatedApps = apps.map((app: any) => {
    if (app.status === 'Approved' && app.paymentStatus !== 'Paid' && app.createdAt) {
      const createdTime = new Date(app.createdAt).getTime();
      if (now - createdTime > ONE_DAY_MS) {
        // Expire the application
        app.status = 'Expired';
        modified = true;
        // Optionally update in db asynchronously
        saveDoc('applications', app.id, app).catch(console.error);
      }
    }
    return app;
  });
  
  return updatedApps;
}

export async function fetchApplicationById(id: string): Promise<any | null> {
  if (IS_PLACEHOLDER) {
    const cache = getCache('applications');
    return cache.find(a => a.id === id) || null;
  }

  try {
    const docVal = await databases.getDocument(DATABASE_ID, 'applications', id);
    return { ...docVal, id: docVal.$id };
  } catch (err) {
    console.warn("[Appwrite Fetch Error] applications id:", err);
  }

  const cache = getCache('applications');
  return cache.find(a => a.id === id) || null;
}

export async function updateApplicationInAppwrite(id: string, data: any): Promise<void> {
  const cache = getCache('applications');
  const matched = cache.find(a => a.id === id);
  if (matched) {
    const next = { ...matched, ...data, id };
    setCache('applications', cache.map(item => item.id === id ? next : item));
  }
  await saveDoc('applications', id, data);
}

/**
 * Ledger/Transactions
 */
export async function saveTransactionToAppwrite(tx: any): Promise<void> {
  await saveDoc('transactions', tx.id, tx);
}

export async function fetchTransactionsFromAppwrite(): Promise<any[]> {
  return await fetchDocs('transactions');
}

/**
 * Withdrawals
 */
export async function saveWithdrawalToAppwrite(withdrawal: any): Promise<void> {
  await saveDoc('withdrawals', withdrawal.id, withdrawal);
}

export async function fetchWithdrawalsFromAppwrite(): Promise<any[]> {
  return await fetchDocs('withdrawals');
}

/**
 * Scheduled Meetings
 */
export async function saveMeetingToAppwrite(meeting: any): Promise<void> {
  await saveDoc('meetings', meeting.id, meeting);
}

export async function fetchMeetingsFromAppwrite(): Promise<any[]> {
  return await fetchDocs('meetings');
}

/**
 * Notifications
 */
export async function saveNotificationToAppwrite(notif: any): Promise<void> {
  if (!checkRateLimit('notifications', 40, 60000)) {
    console.warn('Notification rate limit exceeded.');
    return; // Don't throw for notifications, just swallow
  }
  const currentUserId = auth.currentUser?.uid || getCurrentUserId();
  const mappedNotif = {
    ...notif,
    notificationId: notif.id || notif.notificationId,
    firebaseUid: notif.userId || notif.firebaseUid || currentUserId,
    isRead: notif.read !== undefined ? notif.read : (notif.isRead || false),
    createdAt: notif.timestamp || notif.createdAt || new Date().toISOString()
  };
  await saveDoc('notifications', mappedNotif.id, mappedNotif);
}

export async function fetchNotificationsFromAppwrite(): Promise<any[]> {
  return await fetchDocs('notifications');
}

export async function fetchUnreadNotificationsCountFromAppwrite(): Promise<number> {
  const currentUserId = auth.currentUser ? auth.currentUser.uid : getCurrentUserId();
  if (!currentUserId) return 0;
  
  if (IS_PLACEHOLDER) {
    let unreadCount = 0;
    try {
      const q = query(
        collection(db, 'notifications'), 
        where('firebaseUid', '==', auth.currentUser?.uid || currentUserId),
        where('isRead', '==', false)
      );
      const snapshot = await getDocs(q);
      unreadCount = snapshot.size;
    } catch (e) {
      console.warn("Failed to fetch unread count from Firestore:", e);
    }
    return unreadCount;
  }

  try {
    await ensureAppwriteSession();
    const response = await databases.listDocuments(DATABASE_ID, 'notifications', [
      Query.equal("firebaseUid", auth.currentUser?.uid || currentUserId),
      Query.equal("isRead", false)
    ]);
    return response.total || response.documents.length || 0;
  } catch (err) {
    console.warn("[fetchUnreadNotificationsCountFromAppwrite] error:", err);
    return 0;
  }
}

/**
 * Discussion comment logs
 */
export async function saveDiscussionToAppwrite(post: any): Promise<void> {
  await saveDoc('discussions', post.id, post);
}

export async function deleteDiscussionFromAppwrite(discId: string): Promise<void> {
  await deleteDoc('discussions', discId);
}

export async function fetchDiscussionsFromAppwrite(projectId: string): Promise<any[]> {
  const allDiscussions = await fetchDocs('discussions');
  const mockAuthors = [
    'Dr. Sarah Jenkins',
    'Sarah Jenkins',
    'Dr. Evelyn Vance',
    'Evelyn Vance',
    'Prof. James Finch',
    'James Finch',
    'Evelyn',
    'Sarah',
    'James'
  ];

  const filtered = allDiscussions.filter((d: any) => {
    const isMockPost = d.isMock || 
                       d.id?.includes('_mock_') || 
                       mockAuthors.includes(d.authorName) || 
                       (d.content && d.content.toLowerCase().includes('lorem ipsum')) ||
                       (d.content && d.content.toLowerCase().includes('placeholder comment'));
                       
    if (isMockPost) {
      // Clean from database permanently
      deleteDoc('discussions', d.id).catch(e => {
        console.warn(`Failed to clean mock discussion post ${d.id}:`, e);
      });
      return false;
    }
    return true;
  });

  return filtered.filter(d => d.projectId === projectId);
}

/**
 * Private Messages
 */
export async function saveMessageToAppwrite(msg: any): Promise<void> {
  if (!checkRateLimit('messages', 30, 60000)) {
    throw new Error('Rate limit exceeded: Too many messages sent. Please wait a minute.');
  }
  await saveDoc('messages', msg.id, msg);
}

export async function fetchMessagesFromAppwrite(): Promise<any[]> {
  return await fetchDocs('messages');
}

export async function fetchCuratedHighlightsFromAppwrite(): Promise<any[]> {
  return await fetchDocs('curated_highlights');
}

/**
 * Automated Email Simulation helper
 */
export async function sendAutomatedEmailSimulation(
  appData: any,
  projectData: any,
  slotData: any
): Promise<void> {
  const collabEmailId = `sim_email_collab_${Date.now()}`;
  const ownerEmailId = `sim_email_owner_${Date.now()}`;
  const price = Number(slotData?.price || projectData?.price || 24000);
  const step1 = Math.round(price * 0.2);
  const step2 = price - step1;

  const collabEmailNotif = {
    id: collabEmailId,
    userId: appData.applicantId,
    title: `Registration Confirmed: ${projectData?.title || 'Study'}`,
    message: `To: ${appData.applicantEmail}\nSubject: [Celesté R&D Ledger] Study Seat Confirmed: ${projectData?.title || 'Study'}\n\nDear ${appData.applicantName || 'Scholar'},\n\nCongratulations! Both payments for your research seat in "${projectData?.title || 'Study'}" have been successfully verified and locked in the secure R&D ledger.\n\nPAYMENT SUMMARY:\n- Total Seat Fee: ₹${(price || 0).toLocaleString('en-IN')}\n- initial deposit: ₹${(step1 || 0).toLocaleString('en-IN')} (Verified & Settled)\n-  Project Support: ₹${(step2 || 0).toLocaleString('en-IN')} (Verified & Held in Escrow)\n\nYOUR RESEARCH LEAD:\n- Name: ${projectData?.ownerName || 'Project Lead'}\n\nNEXT STEPS:\nYour access to the active Project Room, datasets, discussion matrix, and live sync calendars has been fully unlocked. You may launch the project room via your dashboard to coordinate with the project lead.\n\nBest regards,\nCelesté Automations Node`,
    type: 'info',
    timestamp: 'Just now',
    read: false,
  };

  const ownerEmailNotif = {
    id: ownerEmailId,
    userId: projectData?.ownerId || 'unknown',
    title: `Scholar Enrolled: ${appData.applicantName || 'Scholar'}`,
    message: `To: ${projectData?.ownerEmail || 'project.lead@celeste-ledger.org'}\nSubject: [Celesté R&D Ledger] New Collaborator Enrolled: ${appData.applicantName || 'Scholar'}\n\nDear ${projectData?.ownerName || 'Project Lead'},\n\nThis is to inform you that Scholar ${appData.applicantName || 'Scholar'} (${appData.applicantEmail || ''}) has successfully completed the two-step secure payment flow to claim the slot "${slotData?.title || 'Research Associate'}" on your hosted study:\n\nSTUDY: "${projectData?.title || 'Study'}"\nTOTAL DEPOSITED: ₹${(price || 0).toLocaleString('en-IN')}\n- 20% Platform Commission: ₹${(step1 || 0).toLocaleString('en-IN')} (Settled)\n-  Project Direct Escrow: ₹${(step2 || 0).toLocaleString('en-IN')} (Verified & Credited to your wallet)\n\nThe collaboration workspace has been initialized. The collaborator has been granted read/write privileges to dataset logs and literature assets, and can participate in project sync schedules.\n\nBest regards,\nCelesté Automations Node`,
    type: 'info',
    timestamp: 'Just now',
    read: false,
  };

  await saveDoc('notifications', collabEmailId, collabEmailNotif);
  await saveDoc('notifications', ownerEmailId, ownerEmailNotif);
}

/**
 * File Upload Utility (Base64 fallback or Appwrite Storage)
 */
export async function uploadFileToAppwrite(file: File, bucketId = import.meta.env.VITE_APPWRITE_STORAGE_BUCKET_ID || 'celeste-assets'): Promise<string> {
  if (!IS_PLACEHOLDER && bucketId) {
    try {
      const response = await storage.createFile(bucketId, ID.unique(), file);
      // Construct public view URL
      return `${VITE_APPWRITE_ENDPOINT}/storage/buckets/${bucketId}/files/${response.$id}/view?project=${VITE_APPWRITE_PROJECT_ID}`;
    } catch (err) {
      console.warn("[Appwrite Storage Upload Error] Falling back to Base64:", err);
    }
  }

  return new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      resolve(reader.result as string);
    };
    reader.onerror = () => {
      resolve(URL.createObjectURL(file));
    };
    reader.readAsDataURL(file);
  });
}
