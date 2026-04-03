import React, { useState, useEffect, useRef } from 'react';
import { 
  ShieldCheck, 
  UploadCloud, 
  FileText, 
  Image as ImageIcon, 
  Type, 
  Files, 
  CheckCircle, 
  XCircle, 
  ChevronDown, 
  Download, 
  Scale, 
  Loader2,
  Settings,
  Sparkles,
  RefreshCw,
  Plus,
  Trash2,
  Gavel,
  User,
  Lock,
  Crown,
  LogOut,
  CreditCard,
  History
} from 'lucide-react';

// --- Configuration ---
const BACKEND_API_BASE = import.meta.env.VITE_BACKEND_API_BASE || "http://127.0.0.1:8020/api/v1";
/** 设为 true（构建时 VITE_DEMO_MODE=true）时仅演示 UI，不请求后端，适合面试/静态托管 */
const DEMO_MODE = import.meta.env.VITE_DEMO_MODE === "true";

/**
 * 模拟的违规案例库 (用于演示和兜底)
 */
const MOCK_CASES = {
  superlative: {
    title: "某化妆品公司因发布绝对化用语广告被罚款20万元",
    content: "2023年5月，上海某化妆品公司在电商平台产品详情页中使用“国家级”、“最高级”、“最佳”、“超级立减”等用语进行宣传。该行为违反了《中华人民共和国广告法》第九条第三项规定。市场监督管理局认为该广告内容误导消费者，构成了发布违法广告的行为，责令当事人停止发布违法广告，并处以罚款人民币20万元的行政处罚。",
    date: "2023-05-12"
  },
  medical: {
    title: "某保健食品暗示治疗功效案被罚",
    content: "某保健食品广告中含有'服用两个疗程，根除高血压'的表述。根据《广告法》第十八条，保健食品广告不得含有表示功效、安全性的断言或者保证，不得涉及疾病预防、治疗功能。该广告被认定为虚假宣传，当地市监局责令其停止发布广告，在相应范围内消除影响，并处罚款10万元。",
    date: "2023-08-20"
  },
  image: {
    title: "图片版权及肖像权侵权纠纷判决",
    content: "某电商在使用模特图片时，超出了授权期限和范围，且未对部分敏感背景进行模糊处理，侵犯了肖像权及公共秩序。法院经审理认为，被告未经许可使用原告肖像用于商业推广，构成侵权。判决该电商立即停止侵权，公开赔礼道歉，并赔偿原告经济损失及精神损害抚慰金共计5万元。",
    date: "2024-01-15"
  }
};

export default function App() {
  // --- User & Subscription State ---
  const [currentUser, setCurrentUser] = useState(null); 
  const [isPremium, setIsPremium] = useState(false);
  const [usageCount, setUsageCount] = useState(0); 

  const maxUsage = isPremium ? 500 : 5; 

  // Auth Modal State
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState('login'); 
  const [authForm, setAuthForm] = useState({ username: '', password: '' });
  const [authErrors, setAuthErrors] = useState({ username: false, password: false }); 

  // Pricing/Subscription Modal State
  const [showPricingModal, setShowPricingModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false); 

  // Interaction States
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // --- App State Management ---
  const [step, setStep] = useState('input'); // input, loading, result, history
  const [industry, setIndustry] = useState('食品');
  const [activeTab, setActiveTab] = useState('text');
  const [customRule, setCustomRule] = useState('');
  
  const [textInputs, setTextInputs] = useState([{ id: 1, value: '' }]);

  const [uploadedFiles, setUploadedFiles] = useState({
    image: [],
    doc: [],
    font: []
  });
  
  const [modalOpen, setModalOpen] = useState(false);
  const [currentCase, setCurrentCase] = useState(null);

  // --- 审查结果与素材关联状态 ---
  const [analysisResults, setAnalysisResults] = useState([]); 
  const [selectedMaterialIdx, setSelectedMaterialIdx] = useState(0);

  const [optimizing, setOptimizing] = useState(false);
  const [optimizedText, setOptimizedText] = useState(null);
  const [expandedLaws, setExpandedLaws] = useState(new Set());
  const [loadingSeconds, setLoadingSeconds] = useState(0);

  // 历史记录状态
  const [historyList, setHistoryList] = useState([]);

  useEffect(() => {
    if (step !== "loading") {
      setLoadingSeconds(0);
      return;
    }
    const timer = setInterval(() => {
      setLoadingSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [step]);

  // --- Helpers ---
  
  const fileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64String = reader.result.split(',')[1];
        resolve(base64String);
      };
      reader.onerror = error => reject(error);
    });
  };

  // --- Auth & Subscription Handlers ---

  const handleAuthSubmit = (e) => {
    e.preventDefault();

    let hasError = false;
    const newErrors = { username: false, password: false };

    if (!authForm.username.trim()) {
      newErrors.username = true;
      hasError = true;
    }
    if (!authForm.password.trim()) {
      newErrors.password = true;
      hasError = true;
    }

    if (hasError) {
      setAuthErrors(newErrors);
      setTimeout(() => setAuthErrors({ username: false, password: false }), 500);
      return;
    }
    
    setIsAuthenticating(true);
    
    setTimeout(() => {
      setCurrentUser({ username: authForm.username });
      setIsAuthenticating(false);
      setShowAuthModal(false);
      setAuthForm({ username: '', password: '' });
    }, 800); 
  };

  const handleLogout = () => {
    setIsLoggingOut(true);
    setTimeout(() => {
      setCurrentUser(null);
      setIsPremium(false);
      setUsageCount(0);
      setStep('input');
      setHistoryList([]); 
      setIsLoggingOut(false);
      setShowAuthModal(true); 
      setAuthMode('login');   
    }, 1000); 
  };

  const handleUpgrade = () => {
    setIsPremium(true);
    setUsageCount(0); 
    setShowPricingModal(false);
    setShowSuccessModal(true); 
  };

  // --- Input Handlers ---

  const addTextInput = () => {
    setTextInputs(prev => [...prev, { id: Date.now(), value: '' }]);
  };

  const removeTextInput = (id) => {
    if (textInputs.length === 1) {
      updateTextInput(id, ''); 
      return;
    }
    setTextInputs(prev => prev.filter(item => item.id !== id));
  };

  const updateTextInput = (id, newValue) => {
    setTextInputs(prev => prev.map(item => item.id === id ? { ...item, value: newValue } : item));
  };

  const handleFileChange = (e, type) => {
    if (!e.target.files) return;
    const files = Array.from(e.target.files);
    
    if (type === 'doc') {
      if (uploadedFiles.doc.length + files.length > 5) {
        alert("文档审查最多可上传5个文档");
        return;
      }
    }

    const processedFiles = files.map(file => ({
      name: file.name,
      size: (file.size / 1024).toFixed(2) + ' KB',
      url: URL.createObjectURL(file),
      type: file.type,
      fileObj: file 
    }));

    setUploadedFiles(prev => ({
      ...prev,
      [type]: [...prev[type], ...processedFiles]
    }));
  };

  const removeFile = (type, index) => {
    setUploadedFiles(prev => ({
      ...prev,
      [type]: prev[type].filter((_, i) => i !== index)
    }));
  };

  const toggleLawExpand = (index) => {
    setExpandedLaws(prev => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  };

  // --- 核心审查与数据逻辑 ---

  const getDevelopingResult = () => ([
    {
      score: 100,
      summary: activeTab === 'doc' ? "文档审查功能开发中，敬请期待。" : "字体审查功能开发中，敬请期待。",
      risks: []
    }
  ]);

  const startReview = () => {
    if (!currentUser) {
      setAuthMode('login');
      setShowAuthModal(true);
      return;
    }

    if (usageCount >= maxUsage) {
      setShowPricingModal(true);
      return;
    }

    let itemsToProcess = [];
    if (activeTab === 'text') {
      itemsToProcess = textInputs.filter(t => t.value.trim().length > 0);
      if (itemsToProcess.length === 0) {
        alert("请输入至少一段需要审查的文本");
        return;
      }
    } else {
      itemsToProcess = uploadedFiles[activeTab];
      if (itemsToProcess.length === 0) {
        alert("请上传需要审查的文件");
        return;
      }
    }

    setUsageCount(prev => prev + 1);
    setStep('loading');
    setAnalysisResults([]); 
    setSelectedMaterialIdx(0);
    setOptimizedText(null); 
    setExpandedLaws(new Set()); 

    if (activeTab === 'text' || activeTab === 'image') {
      callAIAnalysis(itemsToProcess);
    } else {
      setTimeout(() => {
        const developingResults = getDevelopingResult();
        setAnalysisResults(developingResults);
        saveToHistory(itemsToProcess, developingResults);
        setStep('result');
      }, 2000);
    }
  };

  const pollTaskResult = async (taskId, timeoutMs = 240000) => {
    const startedAt = Date.now();
    while (Date.now() - startedAt < timeoutMs) {
      const statusResp = await fetch(`${BACKEND_API_BASE}/review/tasks/${taskId}`);
      if (!statusResp.ok) {
        throw new Error("任务状态查询失败");
      }
      const statusData = await statusResp.json();
      if (statusData.status === "succeeded") {
        return statusData.result?.results || [];
      }
      if (statusData.status === "failed") {
        throw new Error(statusData.error || "审查任务执行失败");
      }
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
    throw new Error("审查超时，请稍后重试");
  };

  // AI 批量处理分析（异步任务 + 轮询）
  const callAIAnalysis = async (items) => {
    try {
      if (DEMO_MODE) {
        await new Promise((r) => setTimeout(r, 1600));
        generateMockResult(items.length, items);
        setStep("result");
        return;
      }

      let resultsArray = [];

      if (activeTab === "text") {
        const payload = {
          industry,
          texts: items.map((item) => item.value),
          custom_rule: customRule
        };
        const response = await fetch(`${BACKEND_API_BASE}/review/tasks/text`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        if (!response.ok) throw new Error("后端文本任务创建失败");
        const data = await response.json();
        resultsArray = await pollTaskResult(data.task_id);
      } else if (activeTab === "image") {
        const imageResults = [];
        for (let i = 0; i < items.length; i++) {
          const formData = new FormData();
          formData.append("industry", industry);
          formData.append("custom_rule", customRule || "");
          formData.append("image", items[i].fileObj);

          // 关键规则：图片审查仅上传图片，不上传文案文本。
          const response = await fetch(`${BACKEND_API_BASE}/review/tasks/image`, {
            method: "POST",
            body: formData
          });
          if (!response.ok) throw new Error("后端图片任务创建失败");
          const data = await response.json();
          const taskResults = await pollTaskResult(data.task_id);
          const itemResult = taskResults?.[0] || { score: 90, summary: "图片审查完成", risks: [] };
          imageResults.push(itemResult);
        }
        resultsArray = imageResults;
      }

      setAnalysisResults(resultsArray);
      saveToHistory(items, resultsArray);
      setStep('result');

    } catch (error) {
      console.error("AI Analysis Failed:", error);
      alert(`审查失败：${error?.message || "请检查 Dify 工作流输入类型设置"}`);
      setStep('input');
    }
  };

  const generateMockResult = (length, itemsForHistory) => {
    const results = Array.from({ length }).map((_, idx) => ({
      score: idx === 0 ? 55 : 95,
      summary: idx === 0 ? "发现包含绝对化用语及虚假承诺的违规内容，建议立即修改。" : "素材合规性良好，未发现明显风险。",
      risks: idx === 0 ? [
        {
          level: 'high',
          title: '使用绝对化用语及虚假承诺',
          content: '广告中使用了“超级立减”中的“超级”一词，以及“专业 安全 有效”、“不致敏不致痘”等绝对化表述。',
          suggestion: '建议删除“超级”等顶级形容词；将“专业 安全 有效”修改为更具象的描述；将“不致敏”修改为“经测试，温和趋避过敏源”并标注测试条件，避免绝对化承诺。',
          law: '《中华人民共和国广告法》第九条第（三）项规定，广告不得使用“国家级”、“最高级”、“最佳”等用语。在监管实践中，“超级”、“顶级”、“第一”等词汇亦属于禁止使用的绝对化用语范畴。此外，根据《化妆品监督管理条例》及配套文件，化妆品广告不得含有“安全”、“无毒”、“不致敏”等对安全性进行绝对化保证的内容。违反第九条规定，由市场监督管理部门责令停止发布广告，对广告主处二十万元以上一百万元以下的罚款。',
          relatedCase: MOCK_CASES['superlative'] 
        }
      ] : []
    }));

    setAnalysisResults(results);
    const historyItems =
      itemsForHistory ??
      (activeTab === "text" ? textInputs.filter((t) => t.value.trim().length > 0) : uploadedFiles[activeTab]);
    saveToHistory(historyItems, results);
  };

  const saveToHistory = (items, results) => {
    const newRecord = {
      id: Date.now(),
      date: new Date().toLocaleString(),
      tab: activeTab,
      industry: industry,
      items: [...items],
      results: [...results]
    };
    setHistoryList(prev => [newRecord, ...prev]);
  };

  const loadHistoryItem = (record) => {
    setActiveTab(record.tab);
    setIndustry(record.industry || '食品');
    if (record.tab === 'text') {
      setTextInputs(record.items);
    } else {
      setUploadedFiles(prev => ({...prev, [record.tab]: record.items}));
    }
    setAnalysisResults(record.results);
    setSelectedMaterialIdx(0);
    setOptimizedText(null);
    setExpandedLaws(new Set());
    setStep('result');
  };

  // --- 下载 Excel 报告逻辑 ---
  const downloadExcel = () => {
    if (!analysisResults || analysisResults.length === 0) {
      alert("没有可导出的数据！");
      return;
    }
    
    let csvContent = "data:text/csv;charset=utf-8,\uFEFF";
    csvContent += "素材序号,审查类型,综合得分,风险等级,风险标题,风险内容,修改建议,法规依据\n";

    analysisResults.forEach((result, idx) => {
      const displayScore = result.score || 100;
      if (result.risks && result.risks.length > 0) {
        result.risks.forEach(risk => {
          const level = risk.level === 'high' ? '高风险' : risk.level === 'medium' ? '中风险' : '低风险';
          const title = `"${(risk.title || '').replace(/"/g, '""').replace(/\n/g, ' ')}"`;
          const content = `"${(risk.content || '').replace(/"/g, '""').replace(/\n/g, ' ')}"`;
          const suggestion = `"${(risk.suggestion || '').replace(/"/g, '""').replace(/\n/g, ' ')}"`;
          const law = `"${(risk.law || '').replace(/"/g, '""').replace(/\n/g, ' ')}"`;
          
          csvContent += `素材 ${idx + 1},${activeTab},${displayScore},${level},${title},${content},${suggestion},${law}\n`;
        });
      } else {
        csvContent += `素材 ${idx + 1},${activeTab},${displayScore},无风险,无,无,无,无\n`;
      }
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `智能审查报告_${new Date().getTime()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };


  const callAIRewrite = async () => {
    setOptimizing(true);
    try {
      const activeItem = activeTab === "text" ? textInputs[selectedMaterialIdx]?.value || "" : "图片素材";
      const sample = activeItem.slice(0, 120);
      setOptimizedText(`【合规改写建议】
建议避免绝对化承诺与疗效性表述，采用客观描述与条件限定语。
示例文案（${industry}）：
基于场景优化体验，效果因人而异，请以实际页面说明为准。
原内容片段：${sample}`);
    } catch (error) {
      setOptimizedText("AI 服务繁忙，请稍后再试。");
    } finally {
      setOptimizing(false);
    }
  };

  // --- Render Components ---

  const renderInputScreen = () => (
    <div className="max-w-5xl mx-auto">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-extrabold text-slate-800 mb-2 tracking-tight flex items-center justify-center gap-2">
           <span className="text-indigo-600">智能广告审查</span>
          <span className="bg-gradient-to-r from-blue-500 to-purple-500 text-white text-xs px-2 py-1 rounded-full uppercase tracking-wider font-bold">AI 驱动</span>
        </h1>
        <p className="text-slate-500 text-lg">智能AI广告合规审查系统，为您规避法律风险</p>
      </div>

      <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100">
        
        <div className="p-8 border-b border-slate-100 bg-slate-50/50">
          <label className="block text-sm font-semibold text-slate-700 mb-3">选择所属行业</label>
          <div className="relative">
            <select 
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              className="w-full appearance-none bg-white border border-slate-300 text-slate-700 py-3 px-4 pr-8 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-shadow cursor-pointer"
            >
              <option value="食品">食品</option>
              <option value="药品">药品</option>
              <option value="医疗器械">医疗器械</option>
              <option value="医疗机构/医疗服务">医疗机构/医疗服务</option>
              <option value="金融">金融</option>
              <option value="化妆品">化妆品</option>
              <option value="教育/培训">教育/培训</option>
              <option value="酒类">酒类</option>
              <option value="农药/兽药/饲料/饲料添加剂">农药/兽药/饲料/饲料添加剂</option>
              <option value="种子/种畜禽/水产苗种/种养殖">种子/种畜禽/水产苗种/种养殖</option>
              <option value="房地产">房地产</option>
              <option value="其他">其他</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-500">
              <ChevronDown className="h-4 w-4" />
            </div>
          </div>
        </div>

        <div className="p-8">
          <div className="flex space-x-2 mb-6 bg-slate-100 p-1 rounded-xl w-max">
            {[
              { id: 'text', label: '文本审查', icon: FileText },
              { id: 'image', label: '图片审查', icon: ImageIcon },
              { id: 'doc', label: '文档审查（开发中）', icon: Files },
              { id: 'font', label: '字体审查（开发中）', icon: Type },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center px-5 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'bg-white text-indigo-600 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
                }`}
              >
                <tab.icon className="w-4 h-4 mr-2" />
                {tab.label}
              </button>
            ))}
          </div>

          <div className="min-h-[250px] mb-8">
            {activeTab === 'text' && (
              <div className="space-y-4">
                {textInputs.map((input, index) => (
                  <div key={input.id} className="relative group animate-in fade-in slide-in-from-bottom-2">
                    <div className="absolute top-3 left-3 px-2 py-0.5 bg-slate-100 text-slate-500 text-xs font-bold rounded-md z-10">
                      段落 {index + 1}
                    </div>
                    <textarea
                      className="w-full h-32 p-4 pt-10 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none transition-all placeholder-slate-400"
                      placeholder={`请输入第 ${index + 1} 段广告文案 (如: 标题、副标题、正文等)...`}
                      value={input.value}
                      onChange={(e) => updateTextInput(input.id, e.target.value)}
                    />
                    {textInputs.length > 1 && (
                      <button 
                        onClick={() => removeTextInput(input.id)}
                        className="absolute top-3 right-3 p-1 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                        title="删除此段"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
                
                <button 
                  onClick={addTextInput}
                  className="w-full py-3 border-2 border-dashed border-indigo-200 rounded-xl text-indigo-500 font-semibold hover:bg-indigo-50 hover:border-indigo-300 transition-all flex items-center justify-center gap-2"
                >
                  <Plus className="w-5 h-5" />
                  添加新的文案段落
                </button>
              </div>
            )}

            {activeTab === 'image' && (
              <div className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center hover:bg-slate-50 transition-colors relative group">
                <input 
                  type="file" accept="image/*" multiple onChange={(e) => handleFileChange(e, 'image')}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
                />
                <div className="flex flex-col items-center justify-center pointer-events-none">
                  <div className="bg-indigo-50 p-4 rounded-full mb-4 group-hover:scale-110 transition-transform">
                    <UploadCloud className="w-8 h-8 text-indigo-600" />
                  </div>
                  <p className="text-slate-600 font-medium">点击或拖拽上传图片素材</p>
                  <p className="text-slate-400 text-sm mt-1">AI 将自动识别图片中的违规文字及敏感元素</p>
                </div>
                {uploadedFiles.image.length > 0 && (
                  <div className="mt-6 grid grid-cols-4 gap-4 relative z-30">
                    {uploadedFiles.image.map((file, idx) => (
                      <div key={idx} className="relative group/item bg-white p-1 rounded-lg shadow-sm border border-slate-200">
                        <img src={file.url} alt="preview" className="w-full h-24 object-cover rounded-md" />
                        <button 
                          onClick={(e) => { e.stopPropagation(); removeFile('image', idx); }}
                          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-md hover:scale-110 transition-transform"
                        >
                          <XCircle className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {(activeTab === 'doc' || activeTab === 'font') && (
              <div className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center hover:bg-slate-50 transition-colors relative group">
                <input 
                  type="file" accept={activeTab === 'doc' ? ".pdf,.doc,.docx" : ".ttf,.otf"} multiple onChange={(e) => handleFileChange(e, activeTab)}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
                />
                <div className="flex flex-col items-center justify-center pointer-events-none">
                  <div className={`p-4 rounded-full mb-4 group-hover:scale-110 transition-transform ${activeTab === 'doc' ? 'bg-orange-50' : 'bg-teal-50'}`}>
                    {activeTab === 'doc' ? <Files className="w-8 h-8 text-orange-600" /> : <Type className="w-8 h-8 text-teal-600" />}
                  </div>
                  <p className="text-slate-600 font-medium">
                    {activeTab === 'doc' ? '上传文档（PDF/word）不超过10M' : '上传字体文件 (TTF, OTF)'}
                  </p>
                  <p className="text-slate-400 text-sm mt-1">最多支持 5 个文件</p>
                </div>
                {uploadedFiles[activeTab].length > 0 && (
                  <div className="mt-6 flex flex-wrap gap-3 relative z-30 justify-center">
                    {uploadedFiles[activeTab].map((file, idx) => (
                      <div key={idx} className="flex items-center bg-white p-2 pr-3 rounded-lg border border-slate-200 shadow-sm">
                        {activeTab === 'doc' ? <Files className="w-5 h-5 text-slate-400 mr-2" /> : <Type className="w-5 h-5 text-slate-400 mr-2" />}
                        <span className="text-sm text-slate-700 max-w-[150px] truncate">{file.name}</span>
                        <button onClick={(e) => { e.stopPropagation(); removeFile(activeTab, idx); }} className="ml-2 text-slate-400 hover:text-red-500">
                          <XCircle className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="mb-8">
            <div className="flex items-center mb-3">
              <Settings className="w-4 h-4 text-slate-500 mr-2" />
              <label className="text-sm font-semibold text-slate-700">自定义审查侧重点（选填）</label>
            </div>
            <textarea
              value={customRule} onChange={(e) => setCustomRule(e.target.value)}
              className="w-full h-20 p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 resize-none"
              placeholder="例如：请重点检查是否包含竞品对比内容，或是否符合双十一促销规范..."
            />
          </div>

          <button onClick={startReview} className="w-full bg-gradient-to-r from-indigo-600 to-violet-600 text-white py-4 rounded-xl font-bold text-lg hover:shadow-lg hover:shadow-indigo-200 transform active:scale-[0.99] transition-all flex items-center justify-center gap-2 group">
            <ShieldCheck className="w-6 h-6 group-hover:scale-110 transition-transform" />
            {(activeTab === 'text' || activeTab === 'image') ? 'AI 智能审查' : '立即审查'}
          </button>
        </div>
      </div>
    </div>
  );

  const renderLoadingScreen = () => (
    <div className="flex flex-col items-center justify-center min-h-[600px] w-full">
      <div className="relative mb-8">
        <div className="absolute inset-0 bg-indigo-500 rounded-full opacity-20 animate-ping"></div>
        <div className="relative bg-white p-6 rounded-full shadow-2xl border-4 border-indigo-100">
          <Loader2 className="w-16 h-16 text-indigo-600 animate-spin" />
        </div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
          <ShieldCheck className="w-8 h-8 text-indigo-600" />
        </div>
      </div>
      <h2 className="text-2xl font-bold text-slate-800 mb-2 animate-pulse">系统正在分析所有素材...</h2>
      <p className="text-slate-500 mb-2">AI 引擎正在比对《中华人民共和国广告法》及行业合规数据库</p>
      <p className="text-slate-400 mb-6 text-sm">已等待 {loadingSeconds}s（复杂工作流可能需要 90-180s）</p>
      {loadingSeconds >= 90 && (
        <p className="text-indigo-600 mb-6 text-sm font-medium">复杂审查进行中，请勿关闭页面，结果将自动返回。</p>
      )}
      <div className="w-64 h-2 bg-slate-100 rounded-full overflow-hidden">
        <div
          className="h-full bg-indigo-600 rounded-full transition-all duration-700"
          style={{ width: `${Math.min(95, 20 + Math.floor((loadingSeconds / 180) * 75))}%` }}
        ></div>
      </div>
    </div>
  );

  const renderHistoryScreen = () => (
    <div className="max-w-6xl mx-auto pb-10 animate-in fade-in slide-in-from-bottom-4">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-extrabold text-slate-800 flex items-center gap-3">
          <div className="bg-indigo-100 p-2 rounded-xl text-indigo-600"><History className="w-6 h-6" /></div> 
          审查历史记录
        </h2>
        <button onClick={() => setStep('input')} className="px-5 py-2 text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 font-bold transition-colors">
          返回工作台
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        {historyList.length === 0 ? (
          <div className="p-16 flex flex-col items-center justify-center text-slate-400">
            <Files className="w-16 h-16 mb-4 text-slate-200" />
            <p className="text-lg font-medium text-slate-500">暂无审查记录</p>
            <p className="text-sm mt-1 text-slate-400">您的每一次审查都会在这里安全存档</p>
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-sm">
                <th className="p-5 font-bold text-slate-600">审查时间</th>
                <th className="p-5 font-bold text-slate-600">素材类型</th>
                <th className="p-5 font-bold text-slate-600">素材数量</th>
                <th className="p-5 font-bold text-slate-600">风险概览</th>
                <th className="p-5 font-bold text-slate-600 text-right">操作</th>
              </tr>
            </thead>
            <tbody>
              {historyList.map(item => {
                const hasHighRisk = item.results.some(r => r.risks && r.risks.some(risk => risk.level === 'high'));
                return (
                  <tr key={item.id} className="border-b border-slate-100 hover:bg-indigo-50/30 transition-colors">
                    <td className="p-5 text-slate-700 font-medium">{item.date}</td>
                    <td className="p-5">
                      <span className="bg-slate-100 text-slate-600 px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider">
                        {item.tab}
                      </span>
                    </td>
                    <td className="p-5 text-slate-700 font-bold">{item.items.length} <span className="font-normal text-slate-400">份</span></td>
                    <td className="p-5">
                      {hasHighRisk ? (
                        <span className="flex items-center gap-1.5 text-red-600 font-bold text-sm"><XCircle className="w-4 h-4"/> 存在高风险</span>
                      ) : (
                        <span className="flex items-center gap-1.5 text-green-600 font-bold text-sm"><CheckCircle className="w-4 h-4"/> 合规良好</span>
                      )}
                    </td>
                    <td className="p-5 text-right">
                      <button onClick={() => loadHistoryItem(item)} className="text-indigo-600 font-bold hover:text-indigo-800 hover:underline text-sm px-3 py-1.5 bg-white border border-indigo-100 rounded shadow-sm">
                        查看报告
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );

  const renderResultScreen = () => {
    if (!analysisResults || analysisResults.length === 0) return <div className="p-10 text-center">数据加载异常，请重试</div>;
    
    const currentResult = analysisResults[selectedMaterialIdx] || { score: 100, summary: "暂无数据", risks: [] };
    const score = currentResult.score || 100;
    const radius = 38;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (score / 100) * circumference;
    
    let colorTheme = { primary: 'text-green-500', track: 'text-green-100', text: 'text-green-600', bg: 'bg-green-100', label: '良好' };
    if (score < 70) colorTheme = { primary: 'text-red-500', track: 'text-red-100', text: 'text-red-600', bg: 'bg-red-100', label: '高风险' };
    else if (score < 85) colorTheme = { primary: 'text-orange-500', track: 'text-orange-100', text: 'text-orange-600', bg: 'bg-orange-100', label: '须优化' };

    const renderItems = activeTab === 'text' ? textInputs.filter(t => t.value.trim().length > 0) : uploadedFiles[activeTab];

    return (
      <div className="max-w-7xl mx-auto pb-10">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-800 flex items-center">
              <span className="bg-indigo-600 text-white p-1 rounded mr-3"><ShieldCheck className="w-5 h-5" /></span>
              智能审查报告
            </h2>
            <p className="text-slate-500 text-sm mt-1">
              生成时间: {new Date().toLocaleString()} | 行业: <span className="font-medium text-slate-600">{industry}</span> | 包含 {renderItems.length} 份素材
            </p>
          </div>
          <div className="flex gap-3">
            <button onClick={() => setStep('input')} className="px-4 py-2 text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 font-bold transition-colors shadow-sm">
              返回修改
            </button>
            <button onClick={downloadExcel} className="px-5 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 shadow-md shadow-green-200/50 font-bold flex items-center gap-2 transition-all transform active:scale-95">
              <Download className="w-4 h-4" /> 导出 Excel 报告
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-[calc(100vh-180px)] min-h-[650px]">
          
          <div className="lg:col-span-5 flex flex-col h-full bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-5 border-b border-slate-100 bg-slate-50 font-bold text-slate-800 flex justify-between items-center z-10 shadow-sm">
              <span>已上传素材 <span className="bg-slate-200 text-slate-600 px-2 py-0.5 rounded text-xs ml-2">{renderItems.length}</span></span>
              <span className="text-xs text-indigo-600 font-bold uppercase bg-indigo-100 px-2 py-1 rounded-md">{activeTab}</span>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50 flex flex-col gap-5 items-start justify-start relative">
              {activeTab === 'text' && renderItems.map((input, idx) => (
                <div 
                  key={input.id || idx} 
                  onClick={() => { setSelectedMaterialIdx(idx); setOptimizedText(null); setExpandedLaws(new Set()); }}
                  className={`w-full cursor-pointer bg-white p-6 shadow-sm border-2 rounded-xl transition-all relative group ${
                    selectedMaterialIdx === idx ? 'border-indigo-500 shadow-md ring-4 ring-indigo-50/50 scale-[1.01]' : 'border-slate-200 hover:border-indigo-300'
                  }`}
                >
                  <div className={`absolute top-4 left-4 text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded ${selectedMaterialIdx === idx ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-500'}`}>
                    文本段落 {idx + 1}
                  </div>
                  {selectedMaterialIdx === idx && (
                    <div className="absolute top-4 right-4 bg-indigo-500 text-white text-xs px-2 py-0.5 rounded shadow font-bold">查看中</div>
                  )}
                  <div className="mt-8 text-slate-700 whitespace-pre-wrap leading-relaxed text-sm">
                    {input.value}
                  </div>
                </div>
              ))}

              {activeTab === 'image' && renderItems.map((file, idx) => (
                 <div 
                   key={idx} 
                   onClick={() => { setSelectedMaterialIdx(idx); setOptimizedText(null); setExpandedLaws(new Set()); }}
                   className={`w-full cursor-pointer relative transition-all rounded-xl overflow-hidden border-2 bg-white p-1 ${
                     selectedMaterialIdx === idx ? 'border-indigo-500 shadow-lg ring-4 ring-indigo-50/50 scale-[1.02]' : 'border-slate-200 hover:border-indigo-300'
                   }`}
                 >
                   <div className={`absolute top-3 left-3 px-2 py-1 rounded-lg backdrop-blur-md font-bold text-xs shadow-sm z-10 ${selectedMaterialIdx === idx ? 'bg-indigo-600/90 text-white' : 'bg-black/60 text-white'}`}>
                     图 {idx + 1}
                   </div>
                   {selectedMaterialIdx === idx && (
                     <div className="absolute top-3 right-3 bg-indigo-500 text-white text-xs px-2 py-1 rounded-lg shadow-sm font-bold z-10 animate-pulse">当前查看</div>
                   )}
                   <img src={file.url} alt={`素材预览 ${idx+1}`} className="w-full h-auto rounded-lg object-contain bg-slate-50" style={{maxHeight: '300px'}} />
                 </div>
              ))}

              {(activeTab === 'doc' || activeTab === 'font') && renderItems.map((file, idx) => (
                <div 
                  key={idx} 
                  onClick={() => { setSelectedMaterialIdx(idx); setOptimizedText(null); setExpandedLaws(new Set()); }}
                  className={`w-full cursor-pointer bg-white p-5 shadow-sm border-2 rounded-xl flex items-center transition-all ${
                    selectedMaterialIdx === idx ? 'border-indigo-500 shadow-md ring-4 ring-indigo-50/50' : 'border-slate-200 hover:border-indigo-300'
                  }`}
                >
                   <div className={`p-3 rounded-lg mr-4 ${selectedMaterialIdx === idx ? 'bg-indigo-100' : 'bg-slate-100'}`}>
                     {activeTab === 'doc' ? <Files className={`w-6 h-6 ${selectedMaterialIdx === idx ? 'text-indigo-600' : 'text-slate-500'}`} /> : <Type className={`w-6 h-6 ${selectedMaterialIdx === idx ? 'text-indigo-600' : 'text-slate-500'}`} />}
                   </div>
                   <div className="flex-1 truncate">
                     <p className={`font-bold truncate ${selectedMaterialIdx === idx ? 'text-indigo-900' : 'text-slate-700'}`}>{file.name}</p>
                     <p className="text-xs text-slate-400 mt-0.5">{file.size}</p>
                   </div>
                   {selectedMaterialIdx === idx && <span className="text-xs bg-indigo-500 text-white px-2 py-1 rounded font-bold ml-2">查看中</span>}
                </div>
              ))}
            </div>

            <div className="p-5 border-t border-slate-200 bg-white shrink-0 z-10 shadow-[0_-10px_20px_-10px_rgba(0,0,0,0.05)]">
               <h4 className="text-sm font-extrabold text-slate-800 mb-3 flex items-center">
                 <Sparkles className="w-4 h-4 text-indigo-500 mr-2" /> 针对当前素材的智能改写
               </h4>
               
               {!optimizedText && !optimizing && (
                 <button 
                   onClick={callAIRewrite}
                   className="w-full py-3.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl border border-indigo-200 border-dashed flex items-center justify-center gap-2 transition-all font-bold text-sm"
                 >
                   <Sparkles className="w-4 h-4" /> 立即生成合规营销文案
                 </button>
               )}

               {optimizing && (
                 <div className="w-full py-4 text-center text-indigo-600 text-sm flex flex-col items-center justify-center gap-2 font-bold bg-indigo-50/50 rounded-xl border border-indigo-100">
                   <Loader2 className="w-5 h-5 animate-spin text-indigo-500" />
                   AI 正在深度思考文案重构...
                 </div>
               )}

               {optimizedText && (
                 <div className="bg-green-50 rounded-xl p-4 border border-green-200 relative group animate-in fade-in slide-in-from-bottom-4 shadow-inner">
                   <p className="text-sm text-green-900 whitespace-pre-wrap pr-6 font-medium leading-relaxed">{optimizedText}</p>
                   <button onClick={callAIRewrite} className="absolute top-3 right-3 text-green-600 hover:text-green-800 bg-white p-1 rounded-md shadow-sm border border-green-100 transition-colors" title="换一个版本">
                     <RefreshCw className="w-4 h-4" />
                   </button>
                 </div>
               )}
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col h-full space-y-6">
             <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8 shrink-0">
                <div className="flex items-center gap-6">
                  <div className="relative w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center flex-shrink-0">
                    <div className={`absolute inset-2 rounded-full blur-lg opacity-60 ${colorTheme.bg}`}></div>
                    <svg className="w-full h-full transform -rotate-90 relative z-10 drop-shadow-sm" viewBox="0 0 100 100">
                      <circle className={colorTheme.track} strokeWidth="8" stroke="currentColor" fill="transparent" r={radius} cx="50" cy="50" />
                      <circle className={`${colorTheme.primary} transition-all duration-1000 ease-out`} strokeWidth="8" strokeDasharray={circumference} strokeDashoffset={strokeDashoffset} strokeLinecap="round" stroke="currentColor" fill="transparent" r={radius} cx="50" cy="50" />
                    </svg>
                    <div className="absolute flex flex-col items-center justify-center z-20">
                      <span className={`text-4xl font-black tracking-tighter ${colorTheme.text}`}>{score}</span>
                    </div>
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-2xl font-extrabold text-slate-800">综合合规指数</h3>
                      <span className={`px-3 py-1 text-sm font-bold rounded-lg ${colorTheme.bg} ${colorTheme.text}`}>
                        {colorTheme.label}
                      </span>
                    </div>
                    <p className="text-slate-600 text-base leading-relaxed mt-3 bg-slate-50 p-3 rounded-lg border border-slate-100">{currentResult.summary}</p>
                  </div>
                </div>
             </div>

             <div className="bg-white rounded-2xl shadow-sm border border-slate-200 flex-1 flex flex-col overflow-hidden">
               <div className="p-5 border-b border-slate-100 bg-slate-50 font-bold text-slate-800 text-lg flex items-center gap-2">
                 当前素材审查详情
                 <span className="text-xs bg-slate-200 text-slate-600 px-2 py-1 rounded font-bold tracking-wider">INDEX {selectedMaterialIdx + 1}</span>
               </div>
               
               <div className="flex-1 overflow-y-auto p-6 space-y-6">
                 {!currentResult.risks || currentResult.risks.length === 0 ? (
                   <div className="h-full flex flex-col items-center justify-center text-slate-400">
                     <CheckCircle className="w-16 h-16 mb-4 text-green-500" />
                     <p className="text-lg font-bold text-slate-600">太棒了！未发现明显合规风险。</p>
                     <p className="text-sm mt-1">您可以放心使用当前素材</p>
                   </div>
                 ) : (
                   currentResult.risks.map((risk, index) => {
                     const lawText = risk.law || '';
                     const isLawLong = lawText.length > 150; 
                     const isLawExpanded = expandedLaws.has(index);
                     const displayLawText = (isLawLong && !isLawExpanded) ? lawText.slice(0, 150) + '...' : lawText;

                     return (
                       <div key={index} className="border border-slate-200 rounded-2xl p-6 hover:border-indigo-300 hover:shadow-md transition-all bg-white shadow-sm group">
                         <div className="flex justify-between items-start mb-5">
                           <div className="flex items-center gap-3">
                             <span className={`px-3 py-1 text-sm font-bold rounded-lg uppercase tracking-wider ${
                               risk.level === 'high' ? 'bg-red-100 text-red-700' :
                               risk.level === 'medium' ? 'bg-orange-100 text-orange-700' :
                               'bg-blue-100 text-blue-700'
                             }`}>
                               {risk.level === 'high' ? '高风险' : risk.level === 'medium' ? '中风险' : '低风险'}
                             </span>
                             <h4 className="text-xl font-bold text-slate-900 group-hover:text-indigo-900 transition-colors">{risk.title}</h4>
                           </div>
                         </div>

                         <div className="space-y-6">
                           <div className="bg-red-50/80 p-5 rounded-xl border border-red-100 text-base text-slate-800 leading-relaxed">
                             <span className="font-extrabold text-red-800 block mb-2 text-sm uppercase tracking-wider">风险内容：</span>
                             {risk.content}
                           </div>

                           <div className="flex gap-4 text-base">
                             <div className="flex-1 bg-indigo-50/50 p-5 rounded-xl border border-indigo-50">
                               <h5 className="font-extrabold text-slate-800 mb-2 flex items-center text-sm uppercase tracking-wider">
                                 <Scale className="w-5 h-5 mr-1.5 text-indigo-600" /> 修改建议
                               </h5>
                               <p className="text-slate-700 leading-relaxed text-base">{risk.suggestion}</p>
                             </div>
                           </div>
                           
                           <div className="text-base text-slate-700 border-t border-slate-100 pt-5 mt-2">
                             <p className="mb-2 leading-relaxed">
                               <span className="font-bold text-slate-800">法规依据：</span> 
                               {displayLawText}
                             </p>
                             {isLawLong && (
                               <button 
                                 onClick={() => toggleLawExpand(index)}
                                 className="text-indigo-600 hover:text-white hover:bg-indigo-500 px-4 py-1.5 rounded-lg transition-colors font-bold inline-flex items-center text-sm shadow-sm border border-indigo-200 hover:border-transparent mt-1"
                               >
                                 {isLawExpanded ? '收起原文' : '点击查看法条全文'}
                               </button>
                             )}
                           </div>

                           {risk.relatedCase && (
                             <div className="mt-4 pt-5 border-t border-slate-100">
                                <div className="flex items-center gap-2 mb-3">
                                  <Gavel className="w-4 h-4 text-orange-600" />
                                  <span className="text-sm font-bold text-slate-700">相关处罚案例参考：</span>
                                </div>
                                <div 
                                  className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex justify-between items-center hover:bg-indigo-50 hover:border-indigo-200 hover:shadow-md transition-all cursor-pointer shadow-sm"
                                  onClick={() => {
                                    setCurrentCase(risk.relatedCase);
                                    setModalOpen(true);
                                  }}
                                >
                                  <div className="flex-1 mr-4">
                                    <p className="text-base font-bold text-slate-800 leading-snug">{risk.relatedCase.title}</p>
                                    <p className="text-sm text-slate-500 mt-1.5 font-medium">{risk.relatedCase.date ? risk.relatedCase.date + ' | ' : ''}点击了解处罚详情</p>
                                  </div>
                                  <button className="text-indigo-600 text-sm font-bold flex-shrink-0 px-4 py-2 bg-white border border-indigo-200 rounded-lg shadow-sm transition-colors">
                                    查看全文
                                  </button>
                                </div>
                             </div>
                           )}
                         </div>
                       </div>
                     );
                   })
                 )}
               </div>
             </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-100 pb-10">
      {DEMO_MODE && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 text-center text-sm py-2 px-4">
          演示模式：界面与流程为真实交互，审查结果为本地模拟数据，未连接后端与 Dify
        </div>
      )}
      <nav className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-40 shadow-sm">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => setStep('input')}>
          <div className="bg-indigo-600 text-white p-2 rounded-xl shadow-sm">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <span className="font-extrabold text-2xl tracking-tight text-slate-800 hidden sm:inline">智能广告审查</span>
          {DEMO_MODE && (
            <span className="text-xs font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-md border border-amber-200">
              演示
            </span>
          )}
        </div>
        
        <div className="flex items-center gap-6 text-sm font-medium text-slate-600">
          {currentUser ? (
            <>
              <button onClick={() => setStep('history')} className="hover:text-indigo-600 hover:bg-slate-50 px-3 py-2 rounded-lg font-bold transition-colors hidden sm:flex items-center gap-1.5">
                <History className="w-4 h-4"/> 历史记录
              </button>
              
              <div className="flex items-center gap-5">
                <div className="flex flex-col items-end sm:flex-row sm:items-center sm:gap-3 bg-slate-50 px-4 py-1.5 rounded-xl border border-slate-100">
                  <span className="text-xs sm:text-sm text-slate-600 font-medium">
                    剩余可用: <strong className={`text-base ${usageCount >= maxUsage ? "text-red-600" : (isPremium ? "text-indigo-600" : "text-slate-800")}`}>{maxUsage - usageCount}</strong> 次
                  </span>
                  {isPremium ? (
                     <span className="text-xs bg-gradient-to-r from-orange-400 to-amber-500 text-white px-2 py-1 rounded-md font-bold flex items-center gap-1 shadow-sm">
                       <Crown className="w-3 h-3"/> 高级会员
                     </span>
                  ) : (
                    <button onClick={() => setShowPricingModal(true)} className="text-xs bg-orange-100 text-orange-700 hover:bg-orange-200 px-3 py-1 rounded-md font-bold flex items-center gap-1 transition-colors shadow-sm">
                      <Crown className="w-3 h-3"/> 升级解锁
                    </button>
                  )}
                </div>

                <div className="relative group">
                  <div className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center text-white font-bold cursor-pointer shadow-md hover:ring-4 ring-indigo-100 transition-all">
                    {currentUser.username.charAt(0).toUpperCase()}
                  </div>
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-slate-100 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all overflow-hidden z-50 transform origin-top-right scale-95 group-hover:scale-100">
                    <div className="p-4 border-b border-slate-100 bg-slate-50">
                      <p className="text-xs text-slate-500 font-medium mb-1">当前登录账号</p>
                      <p className="text-base text-slate-800 font-bold truncate">{currentUser.username}</p>
                    </div>
                    <div className="p-2">
                      <button onClick={() => setStep('history')} className="w-full text-left px-4 py-3 text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 rounded-xl flex items-center gap-3 transition-colors sm:hidden font-bold">
                        <History className="w-4 h-4"/> 历史记录
                      </button>
                      <button onClick={handleLogout} className="w-full text-left px-4 py-3 text-red-600 hover:bg-red-50 rounded-xl flex items-center gap-3 transition-colors font-bold">
                        <LogOut className="w-4 h-4"/> 安全退出
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <button 
              onClick={() => { setAuthMode('login'); setShowAuthModal(true); }} 
              className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 shadow-md font-bold flex items-center gap-2 transition-all hover:scale-105 active:scale-95"
            >
              <User className="w-4 h-4" /> 登录 / 免费注册
            </button>
          )}
        </div>
      </nav>

      <main className="p-6 md:p-8 lg:p-10">
        {step === 'input' && renderInputScreen()}
        {step === 'loading' && renderLoadingScreen()}
        {step === 'result' && renderResultScreen()}
        {step === 'history' && renderHistoryScreen()}
      </main>

      {showAuthModal && (
        <div className="fixed inset-0 bg-slate-900/60 z-[100] flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden scale-100 opacity-100 flex flex-col relative">
            <button onClick={() => setShowAuthModal(false)} className="absolute top-5 right-5 text-slate-400 hover:text-slate-800 bg-slate-100 p-1.5 rounded-full transition-colors z-10">
              <XCircle className="w-6 h-6" />
            </button>
            <div className="p-10">
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-indigo-100 rounded-2xl flex items-center justify-center mx-auto mb-4 text-indigo-600 rotate-3">
                  {authMode === 'login' ? <User className="w-8 h-8 -rotate-3"/> : <Sparkles className="w-8 h-8 -rotate-3"/>}
                </div>
                <h3 className="text-3xl font-black text-slate-800">{authMode === 'login' ? '欢迎回来' : '创建新账号'}</h3>
                <p className="text-slate-500 mt-2 text-base">
                  {authMode === 'login' ? '登录以继续使用广告合规审查服务' : '注册即享每月 5 次免费审查额度'}
                </p>
              </div>

              <form onSubmit={handleAuthSubmit} className="space-y-5" noValidate>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">用户名</label>
                  <div className="relative">
                    <User className={`w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${authErrors.username ? 'text-red-500' : 'text-slate-400'}`} />
                    <input 
                      type="text" 
                      value={authForm.username} 
                      onChange={e => {
                        setAuthForm({...authForm, username: e.target.value});
                        if(authErrors.username) setAuthErrors(prev => ({...prev, username: false}));
                      }}
                      className={`w-full pl-12 pr-4 py-3.5 bg-slate-50 border-2 rounded-xl focus:outline-none transition-all font-medium ${
                        authErrors.username 
                          ? 'border-red-500 focus:border-red-500 animate-shake bg-red-50/50 text-red-900 placeholder-red-300' 
                          : 'border-slate-200 focus:border-indigo-500 focus:bg-white text-slate-800'
                      }`}
                      placeholder="请输入任意用户名"
                      disabled={isAuthenticating}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">密码</label>
                  <div className="relative">
                    <Lock className={`w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${authErrors.password ? 'text-red-500' : 'text-slate-400'}`} />
                    <input 
                      type="password" 
                      value={authForm.password} 
                      onChange={e => {
                        setAuthForm({...authForm, password: e.target.value});
                        if(authErrors.password) setAuthErrors(prev => ({...prev, password: false}));
                      }}
                      className={`w-full pl-12 pr-4 py-3.5 bg-slate-50 border-2 rounded-xl focus:outline-none transition-all font-medium ${
                        authErrors.password 
                          ? 'border-red-500 focus:border-red-500 animate-shake bg-red-50/50 text-red-900 placeholder-red-300' 
                          : 'border-slate-200 focus:border-indigo-500 focus:bg-white text-slate-800'
                      }`}
                      placeholder="请输入任意密码"
                      disabled={isAuthenticating}
                    />
                  </div>
                </div>
                <button 
                  type="submit" 
                  disabled={isAuthenticating}
                  className="w-full py-4 bg-indigo-600 text-white rounded-xl font-bold text-lg hover:bg-indigo-700 shadow-xl shadow-indigo-200 transition-all mt-6 flex items-center justify-center gap-2 disabled:opacity-75 disabled:cursor-wait"
                >
                  {isAuthenticating ? (
                    <><Loader2 className="w-5 h-5 animate-spin" /> {authMode === 'login' ? '正在登录...' : '注册中...'}</>
                  ) : (
                    authMode === 'login' ? '立即登录' : '注册并登录'
                  )}
                </button>
              </form>

              <div className="mt-8 text-center text-sm text-slate-500 font-medium">
                {authMode === 'login' ? '还没有账号？' : '已有账号？'}
                <button onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')} className="text-indigo-600 font-bold hover:text-indigo-800 transition-colors ml-1">
                  {authMode === 'login' ? '免费注册' : '直接登录'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showPricingModal && (
        <div className="fixed inset-0 bg-slate-900/60 z-[100] flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full overflow-hidden scale-100 opacity-100 flex flex-col relative">
            <button onClick={() => setShowPricingModal(false)} className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 bg-slate-100 rounded-full p-1.5 z-10 transition-colors">
              <XCircle className="w-6 h-6" />
            </button>
            <div className="p-8 md:p-10">
              <div className="text-center mb-8">
                <h3 className="text-3xl font-black text-slate-900">升级高级会员，解锁无限潜能</h3>
                <p className="text-slate-500 mt-2 text-lg font-medium">您本月的免费审查次数已耗尽，请升级会员继续使用</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="border-2 border-slate-100 rounded-2xl p-8 relative">
                  {isPremium ? null : <div className="absolute top-0 right-0 bg-slate-200 text-slate-600 text-xs font-bold px-4 py-1.5 rounded-bl-xl rounded-tr-xl">当前计划</div>}
                  <h4 className="text-2xl font-bold text-slate-800">普通用户</h4>
                  <div className="mt-4 mb-8">
                    <span className="text-5xl font-black text-slate-900">¥0</span>
                    <span className="text-slate-500 font-bold text-lg"> / 月</span>
                  </div>
                  <ul className="space-y-4 mb-8 font-medium">
                    <li className="flex items-center text-slate-600"><CheckCircle className="w-5 h-5 text-indigo-500 mr-3 flex-shrink-0"/> 每月 5 次 AI 审查额度</li>
                    <li className="flex items-center text-slate-600"><CheckCircle className="w-5 h-5 text-indigo-500 mr-3 flex-shrink-0"/> 基础文本与图片检测</li>
                    <li className="flex items-center text-slate-400 line-through"><XCircle className="w-5 h-5 text-slate-300 mr-3 flex-shrink-0"/> AI 智能改写优化</li>
                    <li className="flex items-center text-slate-400 line-through"><XCircle className="w-5 h-5 text-slate-300 mr-3 flex-shrink-0"/> 导出详细 Excel 报告</li>
                  </ul>
                  <button disabled className="w-full py-4 bg-slate-100 text-slate-400 rounded-xl font-bold text-lg cursor-not-allowed">
                    {isPremium ? "不可用" : "免费额度已用完"}
                  </button>
                </div>

                <div className="border-2 border-indigo-600 rounded-2xl p-8 relative shadow-2xl shadow-indigo-100 bg-gradient-to-b from-indigo-50/80 to-white">
                  <div className="absolute top-0 right-0 bg-gradient-to-r from-orange-400 to-red-500 text-white text-xs font-bold px-4 py-1.5 rounded-bl-xl rounded-tr-xl flex items-center gap-1 shadow-sm">
                    <Crown className="w-4 h-4"/> 推荐
                  </div>
                  <h4 className="text-2xl font-bold text-indigo-900">高级会员</h4>
                  <div className="mt-4 mb-8">
                    <span className="text-5xl font-black text-indigo-600">¥99</span>
                    <span className="text-slate-500 font-bold text-lg"> / 月</span>
                  </div>
                  <ul className="space-y-4 mb-8 font-medium">
                    <li className="flex items-center text-slate-800"><CheckCircle className="w-5 h-5 text-indigo-600 mr-3 flex-shrink-0"/> 每月 <strong className="mx-1 text-indigo-600 text-lg">500</strong> 次 AI 审查额度</li>
                    <li className="flex items-center text-slate-700"><CheckCircle className="w-5 h-5 text-indigo-600 mr-3 flex-shrink-0"/> 全能多模态深度检测</li>
                    <li className="flex items-center text-slate-700"><CheckCircle className="w-5 h-5 text-indigo-600 mr-3 flex-shrink-0"/> 解锁 AI 智能营销改写</li>
                    <li className="flex items-center text-slate-700"><CheckCircle className="w-5 h-5 text-indigo-600 mr-3 flex-shrink-0"/> 支持批量导出 Excel 报告</li>
                  </ul>
                  <button onClick={handleUpgrade} className="w-full py-4 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white rounded-xl font-bold text-lg shadow-xl shadow-indigo-200 transition-all flex items-center justify-center gap-2 transform active:scale-95">
                    <CreditCard className="w-6 h-6" />
                    模拟支付并开通
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {modalOpen && currentCase && (
        <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4 md:p-6 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full overflow-hidden scale-100 opacity-100 flex flex-col max-h-full">
            <div className="p-6 md:p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50 flex-shrink-0">
              <div className="flex items-center gap-3">
                <Gavel className="w-6 h-6 text-red-600" />
                <h3 className="font-extrabold text-xl text-slate-800">违规处罚案例详情</h3>
              </div>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-600 bg-white p-2 rounded-full shadow-sm transition-colors focus:outline-none">
                <XCircle className="w-6 h-6" />
              </button>
            </div>
            
            <div className="p-6 md:p-10 overflow-y-auto">
              <div className="mb-8">
                 <span className="inline-block px-3 py-1 bg-red-100 text-red-700 text-xs font-bold rounded-lg mb-4 uppercase tracking-wider">
                  真实/相关案例
                </span>
                <h4 className="text-3xl font-black text-slate-900 leading-snug">{currentCase.title}</h4>
                {currentCase.date && <p className="text-base text-slate-500 mt-3 font-medium">处罚时间/年份: {currentCase.date}</p>}
              </div>
              
              <div className="bg-slate-50/80 p-8 rounded-2xl border border-slate-200 text-slate-800 text-lg leading-loose shadow-inner font-medium">
                {currentCase.content}
              </div>
              
              <div className="mt-10 flex justify-end gap-4">
                <button 
                  onClick={() => setModalOpen(false)}
                  className="px-8 py-3.5 bg-slate-100 text-slate-700 rounded-xl hover:bg-slate-200 font-bold transition-colors text-lg"
                >
                  关闭
                </button>
                <button 
                  onClick={() => setModalOpen(false)}
                  className="px-8 py-3.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 font-bold shadow-xl shadow-indigo-200 transition-all text-lg"
                >
                  我已了解风险
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showSuccessModal && (
        <div className="fixed inset-0 bg-slate-900/60 z-[110] flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl shadow-2xl max-w-sm w-full p-10 text-center scale-100 opacity-100 animate-in zoom-in-95">
            <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
              <CheckCircle className="w-12 h-12 text-green-500" />
            </div>
            <h3 className="text-3xl font-black text-slate-800 mb-4">支付成功！</h3>
            <p className="text-slate-500 mb-10 leading-relaxed font-medium text-lg">
              感谢支持。您已成功升级为高级会员，每月可享 <strong className="text-indigo-600 font-black text-2xl mx-1">500</strong> 次智能审查额度。
            </p>
            <button 
              onClick={() => setShowSuccessModal(false)}
              className="w-full py-4 bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-xl font-bold text-lg hover:shadow-xl hover:shadow-indigo-200 transition-all"
            >
              立即开始使用
            </button>
          </div>
        </div>
      )}

      {isLoggingOut && (
        <div className="fixed inset-0 bg-slate-900/40 z-[200] flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white px-10 py-8 rounded-3xl shadow-2xl flex flex-col items-center gap-5 animate-in zoom-in-95">
            <Loader2 className="w-12 h-12 text-indigo-600 animate-spin" />
            <p className="text-slate-700 font-bold text-xl tracking-wide">正在安全退出系统...</p>
          </div>
        </div>
      )}

      <style>{`
        @keyframes progress { 0% { width: 0%; } 50% { width: 70%; } 100% { width: 100%; } }
        .animate-progress { animation: progress 2.5s ease-in-out infinite; }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20%, 60% { transform: translateX(-5px); }
          40%, 80% { transform: translateX(5px); }
        }
        .animate-shake { animation: shake 0.4s cubic-bezier(.36,.07,.19,.97) both; }
      `}</style>
    </div>
  );
}