
import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, UserPlus, ShieldAlert, Trash2, BookOpen, UserCheck, Plus, Check, ShieldCheck, Edit3, Lock, User as UserIcon } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.tsx';
import { UserRole, TherapyCategory, Therapist, TreatmentItem } from '../../types.ts';
import { CATEGORY_LABELS } from '../../constants.tsx';
import Modal from '../Common/Modal.tsx';

interface Account {
  id: string;
  username: string;
  password?: string;
  displayName: string;
  role: UserRole;
  status: 'Active' | 'Inactive';
}

const SettingsView: React.FC = () => {
  const { user: currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState<'accounts' | 'therapists' | 'items'>('accounts');
  
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [therapists, setTherapists] = useState<Therapist[]>([]);
  const [items, setItems] = useState<TreatmentItem[]>([]);
  
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);

  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<TreatmentItem | null>(null);
  
  const [isTherapistModalOpen, setIsTherapistModalOpen] = useState(false);
  const [editingTherapist, setEditingTherapist] = useState<Therapist | null>(null);

  useEffect(() => {
    const savedItems = localStorage.getItem('clinic_items');
    const savedTherapists = localStorage.getItem('clinic_therapists');
    const savedAccounts = localStorage.getItem('clinic_accounts');
    
    if (savedItems) setItems(JSON.parse(savedItems));
    if (savedTherapists) setTherapists(JSON.parse(savedTherapists));
    if (savedAccounts) setAccounts(JSON.parse(savedAccounts));
    else {
      const defaultAccounts: Account[] = [
        { id: 'admin-1', username: 'chin', password: 'akv2600', displayName: '管理員', role: UserRole.ADMIN, status: 'Active' }
      ];
      setAccounts(defaultAccounts);
      localStorage.setItem('clinic_accounts', JSON.stringify(defaultAccounts));
    }
  }, []);

  const saveAccounts = (newAccounts: Account[]) => {
    setAccounts(newAccounts);
    localStorage.setItem('clinic_accounts', JSON.stringify(newAccounts));
  };

  const saveItems = (newItems: TreatmentItem[]) => {
    setItems(newItems);
    localStorage.setItem('clinic_items', JSON.stringify(newItems));
  };

  const saveTherapists = (newTherapists: Therapist[]) => {
    setTherapists(newTherapists);
    localStorage.setItem('clinic_therapists', JSON.stringify(newTherapists));
  };

  const handleDeleteAccount = (id: string, username: string) => {
    if (username === 'chin') {
      alert('核心系統管理員禁止刪除');
      return;
    }
    saveAccounts(accounts.filter(acc => acc.id !== id));
  };

  if (currentUser?.role !== UserRole.ADMIN) {
    return <div className="p-10 text-center text-red-500 font-bold">無權限訪問</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-cheer-dark rounded-2xl shadow-lg">
            <SettingsIcon size={24} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-cheer-dark">系統設定</h1>
            <p className="text-gray-500 text-sm">管理診所帳號與基礎資料</p>
          </div>
        </div>
      </div>

      <div className="flex items-center p-1 bg-gray-100 rounded-full w-fit">
        {[
          { id: 'accounts', label: '帳號權限', icon: ShieldAlert },
          { id: 'therapists', label: '治療師管理', icon: UserCheck },
          { id: 'items', label: '治療項目', icon: BookOpen }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-bold transition-all ${activeTab === tab.id ? 'bg-white text-cheer-dark shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
          >
            <tab.icon size={16} />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-8">
        {activeTab === 'accounts' && (
          <div className="glass p-8 rounded-clinic border border-white/40 shadow-xl space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-cheer-dark">帳號清單</h2>
              <button 
                onClick={() => { setEditingAccount(null); setIsAccountModalOpen(true); }}
                className="flex items-center gap-2 px-6 py-3 bg-cheer-yellow text-cheer-dark rounded-full text-sm font-bold shadow-sm hover:scale-105 active:scale-95 transition-all"
              >
                <UserPlus size={18} /> 新增系統帳號
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
               {accounts.map((acc) => (
                <div key={acc.id} className="group relative p-5 bg-white border border-gray-100 rounded-2xl shadow-sm hover:shadow-md transition-all">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-white ${acc.username === 'chin' ? 'bg-cheer-dark' : 'bg-cheer-orange'}`}>
                        {acc.username === 'chin' ? <ShieldCheck size={24} /> : acc.displayName[0]}
                      </div>
                      <div>
                        <p className="font-bold text-cheer-dark">{acc.displayName}</p>
                        <p className="text-xs text-gray-400">@{acc.username}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => { setEditingAccount(acc); setIsAccountModalOpen(true); }} className="p-2 text-gray-400 hover:text-cheer-dark"><Edit3 size={18} /></button>
                      {acc.username !== 'chin' && <button onClick={() => handleDeleteAccount(acc.id, acc.username)} className="p-2 text-gray-400 hover:text-red-500"><Trash2 size={18} /></button>}
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between text-[10px] font-bold">
                    <span className="px-2 py-0.5 bg-gray-100 text-gray-500 rounded-full uppercase">{acc.role}</span>
                    <span className={acc.status === 'Active' ? 'text-green-500' : 'text-red-400'}>{acc.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'therapists' && (
          <div className="glass p-8 rounded-clinic border border-white/40 shadow-xl space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">治療師管理</h2>
              <button onClick={() => { setEditingTherapist(null); setIsTherapistModalOpen(true); }} className="px-6 py-3 bg-cheer-orange text-white rounded-full text-sm font-bold shadow-md hover:scale-105 transition-all">
                <Plus size={18} className="inline mr-2" /> 新增治療師
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {therapists.map((t) => (
                <div key={t.id} className="group relative p-6 bg-white rounded-card shadow-sm border border-gray-100">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-full shadow-inner" style={{ backgroundColor: t.color }} />
                    <h3 className="font-black text-cheer-dark text-lg">{t.name}</h3>
                  </div>
                  <div className="absolute top-4 right-4 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
                    <button onClick={() => { setEditingTherapist(t); setIsTherapistModalOpen(true); }} className="p-2 text-gray-300 hover:text-cheer-dark"><Edit3 size={18} /></button>
                    <button onClick={() => saveTherapists(therapists.filter(x => x.id !== t.id))} className="p-2 text-gray-300 hover:text-red-500"><Trash2 size={18} /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'items' && (
          <div className="glass p-8 rounded-clinic border border-white/40 shadow-xl space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">治療項目</h2>
              <button onClick={() => { setEditingItem(null); setIsItemModalOpen(true); }} className="px-6 py-3 bg-cheer-orange text-white rounded-full text-sm font-bold">
                <Plus size={18} className="inline mr-2" /> 新增項目
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="border-b-2 border-gray-100">
                  <tr>
                    <th className="px-4 py-4 text-xs font-black text-gray-400">項目名稱</th>
                    <th className="px-4 py-4 text-xs font-black text-gray-400">收費</th>
                    <th className="px-4 py-4 text-xs font-black text-gray-400">薪資</th>
                    <th className="px-4 py-4 text-right">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {items.map(item => (
                    <tr key={item.id} className="hover:bg-gray-50">
                      <td className="px-4 py-4 font-bold text-cheer-dark">{item.name}</td>
                      <td className="px-4 py-4 font-mono text-sm">${item.defaultPrice}</td>
                      <td className="px-4 py-4 font-mono text-sm text-cheer-orange">${item.defaultFee}</td>
                      <td className="px-4 py-4 text-right">
                        <button onClick={() => { setEditingItem(item); setIsItemModalOpen(true); }} className="p-2 text-gray-400 hover:text-cheer-dark"><Edit3 size={16} /></button>
                        <button onClick={() => saveItems(items.filter(x => x.id !== item.id))} className="p-2 text-gray-400 hover:text-red-500"><Trash2 size={16} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <Modal isOpen={isAccountModalOpen} onClose={() => { setIsAccountModalOpen(false); setEditingAccount(null); }} title={editingAccount ? "編輯帳號資料" : "建立新帳號"}>
        <AccountForm 
          initialData={editingAccount} 
          onSave={(acc) => { 
            if (editingAccount) saveAccounts(accounts.map(a => a.id === acc.id ? acc : a));
            else saveAccounts([...accounts, acc]);
            setIsAccountModalOpen(false);
          }} 
          onCancel={() => setIsAccountModalOpen(false)} 
        />
      </Modal>

      <Modal isOpen={isItemModalOpen} onClose={() => { setIsItemModalOpen(false); setEditingItem(null); }} title="項目細節設定">
        <ItemForm 
          initialData={editingItem} 
          onSave={(item) => { 
            if (editingItem) saveItems(items.map(x => x.id === item.id ? item : x));
            else saveItems([...items, item]);
            setIsItemModalOpen(false);
          }} 
          onCancel={() => setIsItemModalOpen(false)} 
        />
      </Modal>

      <Modal isOpen={isTherapistModalOpen} onClose={() => { setIsTherapistModalOpen(false); setEditingTherapist(null); }} title="治療師個人檔">
        <TherapistForm 
          initialData={editingTherapist} 
          onSave={(t) => { 
            if (editingTherapist) saveTherapists(therapists.map(x => x.id === t.id ? t : x));
            else saveTherapists([...therapists, t]);
            setIsTherapistModalOpen(false);
          }} 
          onCancel={() => setIsTherapistModalOpen(false)} 
        />
      </Modal>
    </div>
  );
};

// 內部表單 - 帳號設定
const AccountForm: React.FC<{ initialData?: Account | null; onSave: (acc: Account) => void; onCancel: () => void }> = ({ initialData, onSave, onCancel }) => {
  const [data, setData] = useState<Partial<Account>>({ username: '', password: '', displayName: '', role: UserRole.STAFF, status: 'Active' });
  useEffect(() => { if (initialData) setData(initialData); }, [initialData]);
  const isCoreAdmin = initialData?.username === 'chin';

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <label className="block text-xs font-bold text-gray-400 mb-1">登入帳號 (ID)</label>
          <div className="relative">
             <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300" size={16} />
             <input type="text" className="w-full pl-10 pr-4 py-3 bg-gray-50 border rounded-xl font-bold" value={data.username} disabled={isCoreAdmin} onChange={e => setData({...data, username: e.target.value})} />
          </div>
        </div>
        <div className="col-span-2">
          <label className="block text-xs font-bold text-gray-400 mb-1">登入密碼</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300" size={16} />
            <input type="password" placeholder="請輸入密碼" className="w-full pl-10 pr-4 py-3 bg-gray-50 border rounded-xl outline-none focus:ring-2 focus:ring-cheer-yellow font-bold" value={data.password || ''} onChange={e => setData({...data, password: e.target.value})} />
          </div>
        </div>
        <div className="col-span-2">
          <label className="block text-xs font-bold text-gray-400 mb-1">顯示名稱 (姓名)</label>
          <input type="text" className="w-full px-4 py-3 bg-gray-50 border rounded-xl font-bold" value={data.displayName} onChange={e => setData({...data, displayName: e.target.value})} />
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-400 mb-1">職務權限</label>
          <select className="w-full px-4 py-3 bg-gray-50 border rounded-xl font-bold" value={data.role} disabled={isCoreAdmin} onChange={e => setData({...data, role: e.target.value as UserRole})}>
            <option value={UserRole.ADMIN}>管理者</option>
            <option value={UserRole.STAFF}>櫃檯人員</option>
            <option value={UserRole.THERAPIST}>治療師</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-400 mb-1">使用狀態</label>
          <select className="w-full px-4 py-3 bg-gray-50 border rounded-xl font-bold" value={data.status} disabled={isCoreAdmin} onChange={e => setData({...data, status: e.target.value as any})}>
            <option value="Active">啟用中</option>
            <option value="Inactive">停用中</option>
          </select>
        </div>
      </div>
      <div className="flex gap-4 pt-6">
        <button onClick={onCancel} className="flex-1 py-4 bg-gray-100 text-gray-500 rounded-2xl font-bold">取消</button>
        <button onClick={() => onSave({ ...data, id: data.id || `acc-${Date.now()}` } as any)} className="flex-1 py-4 bg-cheer-dark text-white rounded-2xl font-bold shadow-lg">儲存設定</button>
      </div>
    </div>
  );
};

// 內部表單 - 項目
const ItemForm: React.FC<{ initialData?: TreatmentItem | null; onSave: (item: TreatmentItem) => void; onCancel: () => void }> = ({ initialData, onSave, onCancel }) => {
  const [data, setData] = useState<Partial<TreatmentItem>>({ name: '', category: TherapyCategory.PSYCHOLOGY, defaultPrice: 1000, defaultFee: 500, isGroup: false });
  useEffect(() => { if (initialData) setData(initialData); }, [initialData]);
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <label className="block text-xs font-bold text-gray-400 mb-1">治療項目名稱</label>
          <input type="text" className="w-full p-4 bg-gray-50 border rounded-xl font-bold" value={data.name} onChange={e => setData({...data, name: e.target.value})} />
        </div>
        <div className="col-span-2">
           <label className="block text-xs font-bold text-gray-400 mb-1">類別</label>
           <select className="w-full p-4 bg-gray-50 border rounded-xl font-bold" value={data.category} onChange={e => setData({...data, category: e.target.value as any})}>
              {Object.entries(CATEGORY_LABELS).map(([k,v]) => <option key={k} value={k}>{v}</option>)}
           </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-400 mb-1">實際收費</label>
          <input type="number" className="w-full p-4 bg-gray-50 border rounded-xl font-bold" value={data.defaultPrice} onChange={e => setData({...data, defaultPrice: Number(e.target.value)})} />
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-400 mb-1">薪資金額</label>
          <input type="number" className="w-full p-4 bg-gray-50 border rounded-xl font-bold" value={data.defaultFee} onChange={e => setData({...data, defaultFee: Number(e.target.value)})} />
        </div>
      </div>
      <div className="flex gap-4 pt-6">
        <button onClick={onCancel} className="flex-1 py-4 bg-gray-100 text-gray-500 rounded-2xl font-bold">取消</button>
        <button onClick={() => onSave({ ...data, id: data.id || `item-${Date.now()}` } as any)} className="flex-1 py-4 bg-cheer-dark text-white rounded-2xl font-bold">儲存項目</button>
      </div>
    </div>
  );
};

// 內部表單 - 治療師
const TherapistForm: React.FC<{ initialData?: Therapist | null; onSave: (t: Therapist) => void; onCancel: () => void }> = ({ initialData, onSave, onCancel }) => {
  const [data, setData] = useState<Partial<Therapist>>({ name: '', category: [TherapyCategory.PSYCHOLOGY], color: '#f9e076' });
  useEffect(() => { if (initialData) setData(initialData); }, [initialData]);
  return (
    <div className="space-y-4">
      <label className="block text-xs font-bold text-gray-400 mb-1">治療師姓名</label>
      <input type="text" className="w-full p-4 bg-gray-50 border rounded-xl font-bold" value={data.name} onChange={e => setData({...data, name: e.target.value})} />
      <label className="block text-xs font-bold text-gray-400 mb-1">個人辨識色</label>
      <div className="flex gap-3">
        {['#f9e076', '#ffb85f', '#e0f2fe', '#e0e7ff', '#fee2e2'].map(c => (
          <button key={c} onClick={() => setData({...data, color: c})} className={`w-10 h-10 rounded-full border-4 ${data.color === c ? 'border-cheer-dark' : 'border-transparent'}`} style={{ backgroundColor: c }} />
        ))}
      </div>
      <div className="flex gap-4 pt-6">
        <button onClick={onCancel} className="flex-1 py-4 bg-gray-100 text-gray-500 rounded-2xl font-bold">取消</button>
        <button onClick={() => onSave({ ...data, id: data.id || `t-${Date.now()}` } as any)} className="flex-1 py-4 bg-cheer-orange text-white rounded-2xl font-bold">儲存資料</button>
      </div>
    </div>
  );
};

export default SettingsView;
