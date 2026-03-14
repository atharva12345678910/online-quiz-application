import { useState, useEffect } from 'react';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { doc, getDoc, setDoc, getDocs, collection, addDoc, query, where, limit } from 'firebase/firestore';
import { auth, db } from './firebase';
import { UserProfile } from './types';
import Login from './components/Login';
import Home from './components/Home';
import Quiz from './components/Quiz';
import Leaderboard from './components/Leaderboard';
import Admin from './components/Admin';
import { Moon, Sun, Trophy, Home as HomeIcon, Settings, LogOut } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

type View = 'login' | 'home' | 'quiz' | 'leaderboard' | 'admin';

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<View>('login');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(false);

  console.log('App Rendering. View:', view, 'User:', user?.username);

  useEffect(() => {
    const checkAndSeed = async () => {
      try {
        const categories = ['PHP', 'Python', 'AI/ML', 'Cloud Computing', 'Cyber Security'];
        
        for (const cat of categories) {
          const q = query(collection(db, 'questions'), where('category', '==', cat), limit(1));
          const qSnapshot = await getDocs(q);
          
          if (qSnapshot.empty) {
            console.log(`No questions for ${cat}. Seeding...`);
            let sampleQuestions: any[] = [];
            
            if (cat === 'PHP') {
              sampleQuestions = [
                { category: 'PHP', question: 'What does PHP stand for?', options: ['Personal Home Page', 'Hypertext Preprocessor', 'Pretext Hypertext Processor', 'Personal Hypertext Processor'], correctAnswer: 'Hypertext Preprocessor', explanation: 'PHP originally stood for Personal Home Page, but it now stands for the recursive acronym PHP: Hypertext Preprocessor.' },
                { category: 'PHP', question: 'Which symbol is used to access properties of an object in PHP?', options: ['.', '->', '::', '=>'], correctAnswer: '->', explanation: 'The arrow operator (->) is used to access object properties and methods in PHP.' },
                { category: 'PHP', question: 'Which function is used to include a file in PHP and stop execution if it fails?', options: ['include()', 'require()', 'import()', 'load()'], correctAnswer: 'require()', explanation: 'require() is identical to include(), except that upon failure it will also produce a fatal E_COMPILE_ERROR level error.' },
                { category: 'PHP', question: 'How do you start a session in PHP?', options: ['session_begin()', 'start_session()', 'session_start()', 'begin_session()'], correctAnswer: 'session_start()', explanation: 'session_start() creates a session or resumes the current one based on a session identifier passed via a GET or POST request, or passed via a cookie.' },
                { category: 'PHP', question: 'Which superglobal variable is used to collect data after submitting an HTML form with method="post"?', options: ['$_GET', '$_POST', '$_REQUEST', '$_SERVER'], correctAnswer: '$_POST', explanation: '$_POST is a PHP superglobal variable which is used to collect form data after submitting an HTML form with method="post".' }
              ];
            } else if (cat === 'Python') {
              sampleQuestions = [
                { category: 'Python', question: 'Which of the following is used to define a block of code in Python?', options: ['Curly braces', 'Parentheses', 'Indentation', 'Quotation marks'], correctAnswer: 'Indentation', explanation: 'Python uses indentation to indicate a block of code.' },
                { category: 'Python', question: 'What is the correct way to create a function in Python?', options: ['function myFunc():', 'def myFunc():', 'create myFunc():', 'func myFunc():'], correctAnswer: 'def myFunc():', explanation: 'The "def" keyword is used to define a function in Python.' },
                { category: 'Python', question: 'Which data type is used to store multiple items in a single variable and is immutable?', options: ['List', 'Dictionary', 'Set', 'Tuple'], correctAnswer: 'Tuple', explanation: 'Tuples are used to store multiple items in a single variable. A tuple is a collection which is ordered and unchangeable (immutable).' },
                { category: 'Python', question: 'How do you insert comments in Python code?', options: ['//', '/*', '#', '--'], correctAnswer: '#', explanation: 'Python uses the hash character (#) to start a comment.' },
                { category: 'Python', question: 'What is the output of print(2 ** 3)?', options: ['6', '8', '9', '5'], correctAnswer: '8', explanation: 'The ** operator in Python is used for exponentiation. 2 to the power of 3 is 8.' }
              ];
            } else if (cat === 'AI/ML') {
              sampleQuestions = [
                { category: 'AI/ML', question: 'What is the primary goal of Supervised Learning?', options: ['To find hidden patterns', 'To predict output for new data based on labeled training data', 'To group similar data points', 'To maximize rewards in an environment'], correctAnswer: 'To predict output for new data based on labeled training data', explanation: 'Supervised learning uses labeled datasets to train algorithms that to classify data or predict outcomes accurately.' },
                { category: 'AI/ML', question: 'Which algorithm is commonly used for classification tasks?', options: ['Linear Regression', 'K-Means Clustering', 'Logistic Regression', 'Principal Component Analysis'], correctAnswer: 'Logistic Regression', explanation: 'Logistic regression is a fundamental classification algorithm, despite its name containing "regression".' },
                { category: 'AI/ML', question: 'What does "Overfitting" mean in Machine Learning?', options: ['Model performs well on training data but poorly on unseen data', 'Model performs poorly on both training and testing data', 'Model is too simple to capture patterns', 'Model takes too long to train'], correctAnswer: 'Model performs well on training data but poorly on unseen data', explanation: 'Overfitting occurs when a model learns the detail and noise in the training data to an extent that it negatively impacts the performance of the model on new data.' },
                { category: 'AI/ML', question: 'What is a Neural Network inspired by?', options: ['Computer architecture', 'Human brain structure', 'Social networks', 'Biological evolution'], correctAnswer: 'Human brain structure', explanation: 'Artificial Neural Networks are computing systems inspired by the biological neural networks that constitute animal brains.' },
                { category: 'AI/ML', question: 'What is the term for a subset of machine learning that uses multi-layered neural networks?', options: ['Deep Learning', 'Reinforcement Learning', 'Unsupervised Learning', 'Natural Language Processing'], correctAnswer: 'Deep Learning', explanation: 'Deep learning is a subset of machine learning that is based on artificial neural networks with representation learning.' }
              ];
            } else if (cat === 'Cloud Computing') {
              sampleQuestions = [
                { category: 'Cloud Computing', question: 'What does SaaS stand for?', options: ['Software as a Service', 'Storage as a Service', 'Security as a Service', 'System as a Service'], correctAnswer: 'Software as a Service', explanation: 'Software as a service (SaaS) allows users to connect to and use cloud-based apps over the Internet.' },
                { category: 'Cloud Computing', question: 'Which cloud service model provides virtualized computing resources over the internet?', options: ['IaaS', 'PaaS', 'SaaS', 'FaaS'], correctAnswer: 'IaaS', explanation: 'Infrastructure as a service (IaaS) is a type of cloud computing service that offers essential compute, storage, and networking resources on demand.' },
                { category: 'Cloud Computing', question: 'Which of the following is a public cloud provider?', options: ['AWS', 'Azure', 'Google Cloud', 'All of the above'], correctAnswer: 'All of the above', explanation: 'Amazon Web Services (AWS), Microsoft Azure, and Google Cloud Platform (GCP) are the leading public cloud providers.' },
                { category: 'Cloud Computing', question: 'What is "Elasticity" in cloud computing?', options: ['Ability to scale resources up or down dynamically', 'Ability to store infinite data', 'Ability to run any operating system', 'Ability to connect from anywhere'], correctAnswer: 'Ability to scale resources up or down dynamically', explanation: 'Elasticity is the ability to grow or shrink infrastructure resources dynamically as needed to adapt to workload changes.' },
                { category: 'Cloud Computing', question: 'Which cloud deployment model is a combination of public and private clouds?', options: ['Community Cloud', 'Hybrid Cloud', 'Multi Cloud', 'Distributed Cloud'], correctAnswer: 'Hybrid Cloud', explanation: 'Hybrid cloud refers to a mixed computing, storage, and services environment made up of on-premises infrastructure, private cloud services, and a public cloud.' }
              ];
            } else if (cat === 'Cyber Security') {
              sampleQuestions = [
                { category: 'Cyber Security', question: 'What does "SQL Injection" refer to?', options: ['A way to speed up database queries', 'A vulnerability where malicious SQL statements are inserted into entry fields', 'A method of database backup', 'A type of firewall'], correctAnswer: 'A vulnerability where malicious SQL statements are inserted into entry fields', explanation: 'SQL injection is a type of vulnerability that allows an attacker to interfere with the queries that an application makes to its database.' },
                { category: 'Cyber Security', question: 'What is "Phishing"?', options: ['A way to catch computer viruses', 'A social engineering attack used to steal user data', 'A method of encrypting hard drives', 'A type of network hardware'], correctAnswer: 'A social engineering attack used to steal user data', explanation: 'Phishing is a type of social engineering where an attacker sends a fraudulent message designed to trick a person into revealing sensitive information.' },
                { category: 'Cyber Security', question: 'What does "2FA" stand for?', options: ['Two Factor Authentication', 'Two File Access', 'Total Firewall Access', 'Technical Factor Analysis'], correctAnswer: 'Two Factor Authentication', explanation: 'Two-factor authentication (2FA) is a security process in which users provide two different authentication factors to verify themselves.' },
                { category: 'Cyber Security', question: 'What is a "Firewall" used for?', options: ['To cool down the server room', 'To monitor and control incoming and outgoing network traffic', 'To speed up internet connection', 'To create backups of data'], correctAnswer: 'To monitor and control incoming and outgoing network traffic', explanation: 'A firewall is a network security device that monitors and filters incoming and outgoing network traffic based on an organization\'s previously established security policies.' },
                { category: 'Cyber Security', question: 'What is the term for a malicious software that encrypts a user\'s files and demands payment for the decryption key?', options: ['Spyware', 'Adware', 'Ransomware', 'Trojan Horse'], correctAnswer: 'Ransomware', explanation: 'Ransomware is a type of malware from cryptovirology that threatens to publish the victim\'s personal data or perpetually block access to it unless a ransom is paid.' }
              ];
            }

            for (const qData of sampleQuestions) {
              await addDoc(collection(db, 'questions'), qData);
            }
          }
        }
        console.log('Auto-seeding check complete.');
      } catch (err) {
        console.error('Auto-seeding failed:', err);
      }
    };

    checkAndSeed();
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
        if (userDoc.exists()) {
          setUser(userDoc.data() as UserProfile);
          setView('home');
        } else {
          // Create profile for new Google user
          const profile: UserProfile = {
            uid: firebaseUser.uid,
            username: firebaseUser.displayName || 'Player',
            isAdmin: firebaseUser.email === 'atharvgolhar18@gmail.com'
          };
          await setDoc(doc(db, 'users', firebaseUser.uid), profile);
          setUser(profile);
          setView('home');
        }
      } else {
        setUser(null);
        setView('login');
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (isDarkMode) {
      document.body.classList.add('dark');
    } else {
      document.body.classList.remove('dark');
    }
  }, [isDarkMode]);

  const handleLogin = async () => {
    try {
      console.log('Attempting Google sign-in...');
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      console.log('Sign-in successful:', result.user.uid);
    } catch (error: any) {
      console.error('Login error:', error);
      alert(`Login failed: ${error.message}`);
    }
  };

  const handleLogout = () => {
    auth.signOut();
  };

  const startQuiz = (category: string) => {
    setSelectedCategory(category);
    setView('quiz');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navigation */}
      {user && view !== 'quiz' && (
        <nav className="glass sticky top-0 z-50 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setView('home')}>
            <div className="bg-primary p-2 rounded-lg">
              <Trophy className="text-white w-5 h-5" />
            </div>
            <span className="font-bold text-xl tracking-tight hidden sm:block">QuizMaster</span>
          </div>

          <div className="flex items-center gap-4">
            <button onClick={() => setView('home')} className={`p-2 rounded-lg transition-colors ${view === 'home' ? 'bg-primary/10 text-primary' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
              <HomeIcon className="w-5 h-5" />
            </button>
            <button onClick={() => setView('leaderboard')} className={`p-2 rounded-lg transition-colors ${view === 'leaderboard' ? 'bg-primary/10 text-primary' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
              <Trophy className="w-5 h-5" />
            </button>
            {user.isAdmin && (
              <button onClick={() => setView('admin')} className={`p-2 rounded-lg transition-colors ${view === 'admin' ? 'bg-primary/10 text-primary' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
                <Settings className="w-5 h-5" />
              </button>
            )}
            <div className="h-6 w-px bg-slate-200 dark:bg-slate-800 mx-1" />
            <button onClick={() => setIsDarkMode(!isDarkMode)} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
              {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <button onClick={handleLogout} className="p-2 rounded-lg hover:bg-red-50 text-red-500 transition-colors">
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </nav>
      )}

      <main className="flex-1 container mx-auto px-4 py-8 max-w-4xl">
        <AnimatePresence mode="wait">
          {view === 'login' && (
            <motion.div key="login" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
              <Login onLogin={handleLogin} />
            </motion.div>
          )}
          {view === 'home' && (
            <motion.div key="home" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}>
              <Home onStartQuiz={startQuiz} />
            </motion.div>
          )}
          {view === 'quiz' && selectedCategory && (
            <motion.div key="quiz" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Quiz category={selectedCategory} user={user!} onFinish={() => setView('leaderboard')} onExit={() => setView('home')} />
            </motion.div>
          )}
          {view === 'leaderboard' && (
            <motion.div key="leaderboard" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <Leaderboard />
            </motion.div>
          )}
          {view === 'admin' && user?.isAdmin && (
            <motion.div key="admin" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
              <Admin />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      {view !== 'quiz' && (
        <footer className="py-8 text-center text-slate-500 text-sm">
          <p>© 2026 QuizMaster Pro • Built with Google AI Studio</p>
        </footer>
      )}
    </div>
  );
}
