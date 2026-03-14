import React, { useState, useEffect } from 'react';
import { collection, addDoc, getDocs, deleteDoc, doc, updateDoc, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import { Question, CATEGORIES } from '../types';
import { Plus, Pencil, Trash2, X, Check, Search } from 'lucide-react';

export default function Admin() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [formData, setFormData] = useState<Omit<Question, 'id'>>({
    category: CATEGORIES[0],
    question: '',
    options: ['', '', '', ''],
    correctAnswer: '',
    explanation: ''
  });

  const fetchQuestions = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, 'questions'), orderBy('category'));
      const querySnapshot = await getDocs(q);
      const fetched = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Question[];
      setQuestions(fetched);
    } catch (error) {
      console.error('Error fetching questions:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.options.includes(formData.correctAnswer)) {
      alert('Correct answer must be one of the options!');
      return;
    }

    try {
      if (editingId) {
        await updateDoc(doc(db, 'questions', editingId), formData);
      } else {
        await addDoc(collection(db, 'questions'), formData);
      }
      setIsModalOpen(false);
      setEditingId(null);
      setFormData({
        category: CATEGORIES[0],
        question: '',
        options: ['', '', '', ''],
        correctAnswer: '',
        explanation: ''
      });
      fetchQuestions();
    } catch (error) {
      console.error('Error saving question:', error);
    }
  };

  const handleEdit = (q: Question) => {
    setEditingId(q.id!);
    setFormData({
      category: q.category,
      question: q.question,
      options: [...q.options],
      correctAnswer: q.correctAnswer,
      explanation: q.explanation || ''
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this question?')) {
      try {
        await deleteDoc(doc(db, 'questions', id));
        fetchQuestions();
      } catch (error) {
        console.error('Error deleting question:', error);
      }
    }
  };

  const filteredQuestions = questions.filter(q => 
    q.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
    q.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const seedData = async () => {
    if (!window.confirm('This will add 20 MCA sample questions. Continue?')) return;
    
    const sampleQuestions: Omit<Question, 'id'>[] = [
      // PHP
      { category: 'PHP', question: 'What does PHP stand for?', options: ['Personal Home Page', 'Hypertext Preprocessor', 'Pretext Hypertext Processor', 'Personal Hypertext Processor'], correctAnswer: 'Hypertext Preprocessor', explanation: 'PHP originally stood for Personal Home Page, but it now stands for the recursive acronym PHP: Hypertext Preprocessor.' },
      { category: 'PHP', question: 'Which symbol is used to access properties of an object in PHP?', options: ['.', '->', '::', '=>'], correctAnswer: '->', explanation: 'The arrow operator (->) is used to access object properties and methods in PHP.' },
      { category: 'PHP', question: 'Which function is used to include a file in PHP and stop execution if it fails?', options: ['include()', 'require()', 'import()', 'load()'], correctAnswer: 'require()', explanation: 'require() is identical to include(), except that upon failure it will also produce a fatal E_COMPILE_ERROR level error.' },
      { category: 'PHP', question: 'How do you start a session in PHP?', options: ['session_begin()', 'start_session()', 'session_start()', 'begin_session()'], correctAnswer: 'session_start()', explanation: 'session_start() creates a session or resumes the current one based on a session identifier passed via a GET or POST request, or passed via a cookie.' },
      
      // Python
      { category: 'Python', question: 'Which of the following is used to define a block of code in Python?', options: ['Curly braces', 'Parentheses', 'Indentation', 'Quotation marks'], correctAnswer: 'Indentation', explanation: 'Python uses indentation to indicate a block of code.' },
      { category: 'Python', question: 'What is the correct way to create a function in Python?', options: ['function myFunc():', 'def myFunc():', 'create myFunc():', 'func myFunc():'], correctAnswer: 'def myFunc():', explanation: 'The "def" keyword is used to define a function in Python.' },
      { category: 'Python', question: 'Which data type is used to store multiple items in a single variable and is immutable?', options: ['List', 'Dictionary', 'Set', 'Tuple'], correctAnswer: 'Tuple', explanation: 'Tuples are used to store multiple items in a single variable. A tuple is a collection which is ordered and unchangeable (immutable).' },
      { category: 'Python', question: 'How do you insert comments in Python code?', options: ['//', '/*', '#', '--'], correctAnswer: '#', explanation: 'Python uses the hash character (#) to start a comment.' },

      // AI/ML
      { category: 'AI/ML', question: 'What is the primary goal of Supervised Learning?', options: ['To find hidden patterns', 'To predict output for new data based on labeled training data', 'To group similar data points', 'To maximize rewards in an environment'], correctAnswer: 'To predict output for new data based on labeled training data', explanation: 'Supervised learning uses labeled datasets to train algorithms that to classify data or predict outcomes accurately.' },
      { category: 'AI/ML', question: 'Which algorithm is commonly used for classification tasks?', options: ['Linear Regression', 'K-Means Clustering', 'Logistic Regression', 'Principal Component Analysis'], correctAnswer: 'Logistic Regression', explanation: 'Logistic regression is a fundamental classification algorithm, despite its name containing "regression".' },
      { category: 'AI/ML', question: 'What does "Overfitting" mean in Machine Learning?', options: ['Model performs well on training data but poorly on unseen data', 'Model performs poorly on both training and testing data', 'Model is too simple to capture patterns', 'Model takes too long to train'], correctAnswer: 'Model performs well on training data but poorly on unseen data', explanation: 'Overfitting occurs when a model learns the detail and noise in the training data to an extent that it negatively impacts the performance of the model on new data.' },
      { category: 'AI/ML', question: 'What is a Neural Network inspired by?', options: ['Computer architecture', 'Human brain structure', 'Social networks', 'Biological evolution'], correctAnswer: 'Human brain structure', explanation: 'Artificial Neural Networks are computing systems inspired by the biological neural networks that constitute animal brains.' },

      // Cloud Computing
      { category: 'Cloud Computing', question: 'What does SaaS stand for?', options: ['Software as a Service', 'Storage as a Service', 'Security as a Service', 'System as a Service'], correctAnswer: 'Software as a Service', explanation: 'Software as a service (SaaS) allows users to connect to and use cloud-based apps over the Internet.' },
      { category: 'Cloud Computing', question: 'Which cloud service model provides virtualized computing resources over the internet?', options: ['IaaS', 'PaaS', 'SaaS', 'FaaS'], correctAnswer: 'IaaS', explanation: 'Infrastructure as a service (IaaS) is a type of cloud computing service that offers essential compute, storage, and networking resources on demand.' },
      { category: 'Cloud Computing', question: 'Which of the following is a public cloud provider?', options: ['AWS', 'Azure', 'Google Cloud', 'All of the above'], correctAnswer: 'All of the above', explanation: 'Amazon Web Services (AWS), Microsoft Azure, and Google Cloud Platform (GCP) are the leading public cloud providers.' },
      { category: 'Cloud Computing', question: 'What is "Elasticity" in cloud computing?', options: ['Ability to scale resources up or down dynamically', 'Ability to store infinite data', 'Ability to run any operating system', 'Ability to connect from anywhere'], correctAnswer: 'Ability to scale resources up or down dynamically', explanation: 'Elasticity is the ability to grow or shrink infrastructure resources dynamically as needed to adapt to workload changes.' },

      // Cyber Security
      { category: 'Cyber Security', question: 'What does "SQL Injection" refer to?', options: ['A way to speed up database queries', 'A vulnerability where malicious SQL statements are inserted into entry fields', 'A method of database backup', 'A type of firewall'], correctAnswer: 'A vulnerability where malicious SQL statements are inserted into entry fields', explanation: 'SQL injection is a type of vulnerability that allows an attacker to interfere with the queries that an application makes to its database.' },
      { category: 'Cyber Security', question: 'What is "Phishing"?', options: ['A way to catch computer viruses', 'A social engineering attack used to steal user data', 'A method of encrypting hard drives', 'A type of network hardware'], correctAnswer: 'A social engineering attack used to steal user data', explanation: 'Phishing is a type of social engineering where an attacker sends a fraudulent message designed to trick a person into revealing sensitive information.' },
      { category: 'Cyber Security', question: 'What does "2FA" stand for?', options: ['Two Factor Authentication', 'Two File Access', 'Total Firewall Access', 'Technical Factor Analysis'], correctAnswer: 'Two Factor Authentication', explanation: 'Two-factor authentication (2FA) is a security process in which users provide two different authentication factors to verify themselves.' },
      { category: 'Cyber Security', question: 'What is a "Firewall" used for?', options: ['To cool down the server room', 'To monitor and control incoming and outgoing network traffic', 'To speed up internet connection', 'To create backups of data'], correctAnswer: 'To monitor and control incoming and outgoing network traffic', explanation: 'A firewall is a network security device that monitors and filters incoming and outgoing network traffic based on an organization\'s previously established security policies.' }
    ];

    try {
      for (const q of sampleQuestions) {
        await addDoc(collection(db, 'questions'), q);
      }
      alert('Seed data added successfully!');
      fetchQuestions();
    } catch (error) {
      console.error('Error seeding data:', error);
    }
  };

  const clearAllQuestions = async () => {
    if (!window.confirm('Are you sure you want to delete ALL questions? This cannot be undone.')) return;
    
    setLoading(true);
    try {
      const qSnapshot = await getDocs(collection(db, 'questions'));
      const deletePromises = qSnapshot.docs.map(doc => deleteDoc(doc.ref));
      await Promise.all(deletePromises);
      alert('All questions deleted successfully!');
      fetchQuestions();
    } catch (error) {
      console.error('Error clearing questions:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black tracking-tight">Admin Panel</h2>
          <p className="text-slate-500">Manage quiz questions and categories.</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={clearAllQuestions}
            className="px-4 py-2 rounded-xl font-bold border border-red-200 text-red-500 hover:bg-red-50 transition-all text-sm"
          >
            Clear All
          </button>
          <button 
            onClick={seedData}
            className="px-4 py-2 rounded-xl font-bold border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all text-sm"
          >
            Seed MCA Data
          </button>
          <button 
            onClick={() => {
              setEditingId(null);
              setFormData({
                category: CATEGORIES[0],
                question: '',
                options: ['', '', '', ''],
                correctAnswer: '',
                explanation: ''
              });
              setIsModalOpen(true);
            }}
            className="btn-primary flex items-center justify-center gap-2"
          >
            <Plus className="w-5 h-5" /> Add Question
          </button>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
        <input 
          type="text"
          placeholder="Search questions or categories..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="input-field pl-12"
        />
      </div>

      <div className="glass rounded-3xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800">
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">Category</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">Question</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={3} className="px-6 py-10 text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary mx-auto"></div>
                  </td>
                </tr>
              ) : filteredQuestions.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-6 py-10 text-center text-slate-500">No questions found.</td>
                </tr>
              ) : (
                filteredQuestions.map((q) => (
                  <tr key={q.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                    <td className="px-6 py-4">
                      <span className="bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider">
                        {q.category}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-medium line-clamp-1">{q.question}</p>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => handleEdit(q)} className="p-2 rounded-lg hover:bg-primary/10 text-primary transition-colors">
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete(q.id!)} className="p-2 rounded-lg hover:bg-red-50 text-red-500 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-sm">
          <div className="glass w-full max-w-2xl rounded-3xl p-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-2xl font-black">{editingId ? 'Edit Question' : 'Add New Question'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-sm font-bold mb-2">Category</label>
                  <select 
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                    className="input-field"
                  >
                    {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-bold mb-2">Question Text</label>
                  <textarea 
                    value={formData.question}
                    onChange={(e) => setFormData({...formData, question: e.target.value})}
                    className="input-field min-h-[100px]"
                    required
                  />
                </div>

                {formData.options.map((opt, idx) => (
                  <div key={idx}>
                    <label className="block text-sm font-bold mb-2">Option {idx + 1}</label>
                    <input 
                      type="text"
                      value={opt}
                      onChange={(e) => {
                        const newOpts = [...formData.options];
                        newOpts[idx] = e.target.value;
                        setFormData({...formData, options: newOpts});
                      }}
                      className="input-field"
                      required
                    />
                  </div>
                ))}

                <div className="md:col-span-2">
                  <label className="block text-sm font-bold mb-2">Correct Answer</label>
                  <select 
                    value={formData.correctAnswer}
                    onChange={(e) => setFormData({...formData, correctAnswer: e.target.value})}
                    className="input-field"
                    required
                  >
                    <option value="">Select correct option</option>
                    {formData.options.map((opt, idx) => (
                      opt && <option key={idx} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-bold mb-2">Explanation (Optional)</label>
                  <textarea 
                    value={formData.explanation}
                    onChange={(e) => setFormData({...formData, explanation: e.target.value})}
                    className="input-field"
                  />
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 px-6 py-3 rounded-xl font-bold border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all">
                  Cancel
                </button>
                <button type="submit" className="flex-1 btn-primary flex items-center justify-center gap-2">
                  <Check className="w-5 h-5" /> {editingId ? 'Update Question' : 'Save Question'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
