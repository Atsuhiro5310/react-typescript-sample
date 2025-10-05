import React, { useState, useEffect, useMemo } from 'react';
import './App.css';

export interface Todo {
  id: number;
  text: string;
  description?: string;
  completed: boolean;
  category?: string;
  priority: 'low' | 'medium' | 'high';
  dueDate?: string;
  tags: string[];
  subtasks: Subtask[];
  createdAt: string;
  updatedAt: string;
}

export interface Subtask {
  id: number;
  text: string;
  completed: boolean;
}

export type SortOption = 'created' | 'due' | 'priority' | 'alphabetical';
export type FilterOption = 'all' | 'completed' | 'pending' | 'overdue';

const App: React.FC = () => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [inputValue, setInputValue] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [category, setCategory] = useState<string>('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [dueDate, setDueDate] = useState<string>('');
  const [tags, setTags] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [sortBy, setSortBy] = useState<SortOption>('created');
  const [filterBy, setFilterBy] = useState<FilterOption>('all');
  const [selectedTodos, setSelectedTodos] = useState<number[]>([]);
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // ローカルストレージからデータを読み込み
  useEffect(() => {
    try {
      const savedTodos = localStorage.getItem('todos');
      const savedDarkMode = localStorage.getItem('darkMode');
      
      if (savedTodos) {
        const parsedTodos = JSON.parse(savedTodos);
        if (Array.isArray(parsedTodos)) {
          setTodos(parsedTodos);
        } else {
          setError('保存されたデータの形式が正しくありません');
        }
      }
      
      if (savedDarkMode) {
        setDarkMode(JSON.parse(savedDarkMode));
      }
    } catch (error) {
      setError('データの読み込みに失敗しました');
      console.error('Failed to load data from localStorage:', error);
    }
  }, []);

  // データが変更されたらローカルストレージに保存
  useEffect(() => {
    try {
      localStorage.setItem('todos', JSON.stringify(todos));
    } catch (error) {
      setError('データの保存に失敗しました');
      console.error('Failed to save todos to localStorage:', error);
    }
  }, [todos]);

  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(darkMode));
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  // キーボードショートカット
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl/Cmd + K: 検索フォーカス
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        const searchInput = document.querySelector('.search-input') as HTMLInputElement;
        searchInput?.focus();
      }
      
      // Ctrl/Cmd + N: 新しいタスク
      if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
        e.preventDefault();
        const todoInput = document.querySelector('.todo-input-field') as HTMLInputElement;
        todoInput?.focus();
      }
      
      // Ctrl/Cmd + D: ダークモード切り替え
      if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
        e.preventDefault();
        setDarkMode(!darkMode);
      }
      
      // Ctrl/Cmd + A: すべて選択
      if ((e.ctrlKey || e.metaKey) && e.key === 'a' && !(e.target as Element)?.closest('input, textarea')) {
        e.preventDefault();
        selectAllTodos();
      }
      
      // Escape: 選択解除
      if (e.key === 'Escape') {
        clearSelection();
      }
      
      // Delete: 選択されたタスクを削除
      if (e.key === 'Delete' && selectedTodos.length > 0) {
        deleteSelectedTodos();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [darkMode, selectedTodos]);

  // 通知機能
  useEffect(() => {
    const checkOverdueTodos = () => {
      const overdueTodos = todos.filter(todo => 
        !todo.completed && 
        todo.dueDate && 
        new Date(todo.dueDate) < new Date()
      );
      
      if (overdueTodos.length > 0) {
        if (Notification.permission === 'granted') {
          new Notification('期限切れのタスクがあります', {
            body: `${overdueTodos.length}個のタスクが期限切れです`,
            icon: '/favicon.ico'
          });
        }
      }
    };

    // 通知許可をリクエスト
    if (Notification.permission === 'default') {
      Notification.requestPermission();
    }

    // 定期的に期限切れをチェック（5分ごと）
    const interval = setInterval(checkOverdueTodos, 5 * 60 * 1000);
    
    // 初回チェック
    checkOverdueTodos();

    return () => clearInterval(interval);
  }, [todos]);

  const addTodo = () => {
    try {
      if (inputValue.trim() !== '') {
        const now = new Date().toISOString();
        const newTodo: Todo = {
          id: Date.now(),
          text: inputValue,
          description: description.trim() || undefined,
          completed: false,
          category: category.trim() || undefined,
          priority,
          dueDate: dueDate || undefined,
          tags: tags.split(',').map(tag => tag.trim()).filter(tag => tag),
          subtasks: [],
          createdAt: now,
          updatedAt: now,
        };
        setTodos([...todos, newTodo]);
        setInputValue('');
        setDescription('');
        setCategory('');
        setPriority('medium');
        setDueDate('');
        setTags('');
        setSuccessMessage('タスクが追加されました');
        setTimeout(() => setSuccessMessage(null), 3000);
      }
    } catch (error) {
      setError('タスクの追加に失敗しました');
      console.error('Failed to add todo:', error);
    }
  };

  const toggleTodo = (id: number) => {
    setTodos(todos.map(todo =>
      todo.id === id ? { ...todo, completed: !todo.completed, updatedAt: new Date().toISOString() } : todo
    ));
  };

  const deleteTodo = (id: number) => {
    setTodos(todos.filter(todo => todo.id !== id));
  };

  const updateTodo = (id: number, updates: Partial<Todo>) => {
    setTodos(todos.map(todo =>
      todo.id === id ? { ...todo, ...updates, updatedAt: new Date().toISOString() } : todo
    ));
  };


  const toggleSubtask = (todoId: number, subtaskId: number) => {
    const todo = todos.find(t => t.id === todoId);
    if (todo) {
      const updatedSubtasks = todo.subtasks.map(subtask =>
        subtask.id === subtaskId ? { ...subtask, completed: !subtask.completed } : subtask
      );
      updateTodo(todoId, { subtasks: updatedSubtasks });
    }
  };

  const deleteSubtask = (todoId: number, subtaskId: number) => {
    const todo = todos.find(t => t.id === todoId);
    if (todo) {
      const updatedSubtasks = todo.subtasks.filter(subtask => subtask.id !== subtaskId);
      updateTodo(todoId, { subtasks: updatedSubtasks });
    }
  };

  // フィルタリングとソート機能（メモ化）
  const filteredAndSortedTodos = useMemo(() => {
    let filtered = todos;

    // 検索フィルタ
    if (searchTerm) {
      filtered = filtered.filter(todo =>
        todo.text.toLowerCase().includes(searchTerm.toLowerCase()) ||
        todo.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        todo.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // ステータスフィルタ
    switch (filterBy) {
      case 'completed':
        filtered = filtered.filter(todo => todo.completed);
        break;
      case 'pending':
        filtered = filtered.filter(todo => !todo.completed);
        break;
      case 'overdue':
        filtered = filtered.filter(todo => 
          !todo.completed && 
          todo.dueDate && 
          new Date(todo.dueDate) < new Date()
        );
        break;
    }

    // ソート
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'alphabetical':
          return a.text.localeCompare(b.text);
        case 'due':
          if (!a.dueDate && !b.dueDate) return 0;
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
        case 'priority':
          const priorityOrder = { high: 3, medium: 2, low: 1 };
          return priorityOrder[b.priority] - priorityOrder[a.priority];
        case 'created':
        default:
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });

    return filtered;
  }, [todos, searchTerm, filterBy, sortBy]);

  // 一括操作
  const toggleSelectedTodos = () => {
    const allCompleted = selectedTodos.every(id => 
      todos.find(todo => todo.id === id)?.completed
    );
    setTodos(todos.map(todo =>
      selectedTodos.includes(todo.id) 
        ? { ...todo, completed: !allCompleted, updatedAt: new Date().toISOString() }
        : todo
    ));
    setSelectedTodos([]);
  };

  const deleteSelectedTodos = () => {
    setTodos(todos.filter(todo => !selectedTodos.includes(todo.id)));
    setSelectedTodos([]);
  };

  const selectAllTodos = () => {
    setSelectedTodos(filteredAndSortedTodos.map(todo => todo.id));
  };

  const clearSelection = () => {
    setSelectedTodos([]);
  };

  // エクスポート・インポート機能
  const exportTodos = () => {
    const dataStr = JSON.stringify(todos, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `todos-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const importTodos = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const importedTodos = JSON.parse(e.target?.result as string);
          if (Array.isArray(importedTodos)) {
            setTodos(importedTodos);
            alert('タスクが正常にインポートされました！');
          } else {
            alert('無効なファイル形式です。');
          }
        } catch (error) {
          alert('ファイルの読み込みに失敗しました。');
        }
      };
      reader.readAsText(file);
    }
    // ファイル入力をリセット
    event.target.value = '';
  };

  // 統計計算（メモ化）
  const stats = useMemo(() => {
    const completed = todos.filter(todo => todo.completed).length;
    const pending = todos.filter(todo => !todo.completed).length;
    const overdue = todos.filter(todo => 
      !todo.completed && 
      todo.dueDate && 
      new Date(todo.dueDate) < new Date()
    ).length;
    
    return {
      total: todos.length,
      completed,
      pending,
      overdue,
      completionRate: todos.length > 0 ? Math.round((completed / todos.length) * 100) : 0,
    };
  }, [todos]);

  return (
    <div className={`app ${darkMode ? 'dark' : 'light'}`}>
      <header className="app-header">
        <div className="header-content">
          <h1>🚀 高度なTODO管理アプリ</h1>
          <div className="header-controls" role="toolbar" aria-label="アプリケーション制御">
            <button 
              onClick={exportTodos}
              className="export-button"
              title="データをエクスポート"
            >
              📤 エクスポート
            </button>
            <label className="import-button" title="データをインポート">
              📥 インポート
              <input
                type="file"
                accept=".json"
                onChange={importTodos}
                style={{ display: 'none' }}
              />
            </label>
            <button 
              onClick={() => setDarkMode(!darkMode)}
              className="theme-toggle"
              title="ダークモード切り替え"
            >
              {darkMode ? '☀️' : '🌙'}
            </button>
          </div>
        </div>
      </header>
      
      <main className="app-main">
        {/* エラーメッセージ */}
        {error && (
          <div className="alert alert-error" role="alert">
            <span>❌ {error}</span>
            <button onClick={() => setError(null)} className="alert-close">×</button>
          </div>
        )}
        
        {/* サクセスメッセージ */}
        {successMessage && (
          <div className="alert alert-success" role="alert">
            <span>✅ {successMessage}</span>
            <button onClick={() => setSuccessMessage(null)} className="alert-close">×</button>
          </div>
        )}
        
        {/* 統計ダッシュボード */}
        <div className="stats-dashboard">
          <div className="stat-card">
            <h3>総タスク数</h3>
            <span className="stat-number">{stats.total}</span>
          </div>
          <div className="stat-card">
            <h3>完了済み</h3>
            <span className="stat-number completed">{stats.completed}</span>
          </div>
          <div className="stat-card">
            <h3>未完了</h3>
            <span className="stat-number pending">{stats.pending}</span>
          </div>
          <div className="stat-card">
            <h3>期限切れ</h3>
            <span className="stat-number overdue">{stats.overdue}</span>
          </div>
          <div className="stat-card">
            <h3>完了率</h3>
            <span className="stat-number">{stats.completionRate}%</span>
          </div>
        </div>

        {/* 検索・フィルタ・ソート */}
        <div className="controls-panel">
          <div className="search-section">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="タスクを検索..."
              className="search-input"
              aria-label="タスクを検索"
              role="searchbox"
            />
          </div>
          
          <div className="filter-section">
            <select 
              value={filterBy} 
              onChange={(e) => setFilterBy(e.target.value as FilterOption)}
              className="filter-select"
              aria-label="タスクをフィルタ"
            >
              <option value="all">すべて</option>
              <option value="pending">未完了</option>
              <option value="completed">完了済み</option>
              <option value="overdue">期限切れ</option>
            </select>
            
            <select 
              value={sortBy} 
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="sort-select"
              aria-label="タスクをソート"
            >
              <option value="created">作成日順</option>
              <option value="due">期限順</option>
              <option value="priority">優先度順</option>
              <option value="alphabetical">アルファベット順</option>
            </select>
          </div>

          {/* 一括操作 */}
          {selectedTodos.length > 0 && (
            <div className="bulk-actions">
              <span>{selectedTodos.length}個選択中</span>
              <button onClick={toggleSelectedTodos} className="bulk-button">
                一括完了/未完了
              </button>
              <button onClick={deleteSelectedTodos} className="bulk-button delete">
                一括削除
              </button>
              <button onClick={clearSelection} className="bulk-button">
                選択解除
              </button>
            </div>
          )}
        </div>

        {/* タスク追加フォーム */}
        <div className="todo-form">
          <div className="form-row">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addTodo()}
              placeholder="新しいタスクを入力してください"
              className="todo-input-field"
            />
            <button onClick={addTodo} className="add-button">
              追加
            </button>
          </div>
          
          <div className="form-details">
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="詳細説明（任意）"
              className="description-input"
            />
            
            <div className="form-row">
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="カテゴリ（任意）"
                className="category-input"
              />
              
              <select 
                value={priority} 
                onChange={(e) => setPriority(e.target.value as 'low' | 'medium' | 'high')}
                className="priority-select"
              >
                <option value="low">低優先度</option>
                <option value="medium">中優先度</option>
                <option value="high">高優先度</option>
              </select>
              
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="due-date-input"
              />
            </div>
            
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="タグ（カンマ区切り）"
              className="tags-input"
            />
          </div>
        </div>

        {/* タスクリスト */}
        <div className="todo-list" role="main" aria-label="タスクリスト">
          {filteredAndSortedTodos.length === 0 ? (
            <p className="empty-message" role="status" aria-live="polite">
              {searchTerm ? '検索結果がありません' : 'タスクがありません。新しいタスクを追加してください。'}
            </p>
          ) : (
            <>
              <div className="list-header">
                <button onClick={selectAllTodos} className="select-all-button" aria-label="すべてのタスクを選択">
                  すべて選択
                </button>
                <span className="list-count" aria-live="polite">
                  {filteredAndSortedTodos.length}個のタスク
                </span>
              </div>
              
              {filteredAndSortedTodos.map(todo => (
                <div key={todo.id} className={`todo-item ${todo.completed ? 'completed' : ''} priority-${todo.priority}`} role="listitem">
                  <div className="todo-main">
                    <input
                      type="checkbox"
                      checked={selectedTodos.includes(todo.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedTodos([...selectedTodos, todo.id]);
                        } else {
                          setSelectedTodos(selectedTodos.filter(id => id !== todo.id));
                        }
                      }}
                      className="todo-select"
                      aria-label={`${todo.text}を選択`}
                    />
                    
                    <input
                      type="checkbox"
                      checked={todo.completed}
                      onChange={() => toggleTodo(todo.id)}
                      className="todo-checkbox"
                      aria-label={`${todo.text}を${todo.completed ? '未完了' : '完了'}にする`}
                    />
                    
                    <div className="todo-content">
                      <div className="todo-header">
                        <span className="todo-text">{todo.text}</span>
                        <div className="todo-meta">
                          {todo.category && <span className="category-badge">{todo.category}</span>}
                          <span className={`priority-badge priority-${todo.priority}`}>
                            {todo.priority === 'high' ? '高' : todo.priority === 'medium' ? '中' : '低'}
                          </span>
                          {todo.dueDate && (
                            <span className={`due-date ${new Date(todo.dueDate) < new Date() && !todo.completed ? 'overdue' : ''}`}>
                              {new Date(todo.dueDate).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </div>
                      
                      {todo.description && (
                        <p className="todo-description">{todo.description}</p>
                      )}
                      
                      {todo.tags.length > 0 && (
                        <div className="todo-tags">
                          {todo.tags.map((tag: string, index: number) => (
                            <span key={index} className="tag">{tag}</span>
                          ))}
                        </div>
                      )}
                      
                      {todo.subtasks.length > 0 && (
                        <div className="subtasks">
                          <h4>サブタスク:</h4>
                          {todo.subtasks.map((subtask: Subtask) => (
                            <div key={subtask.id} className="subtask">
                              <input
                                type="checkbox"
                                checked={subtask.completed}
                                onChange={() => toggleSubtask(todo.id, subtask.id)}
                                className="subtask-checkbox"
                              />
                              <span className={`subtask-text ${subtask.completed ? 'completed' : ''}`}>
                                {subtask.text}
                              </span>
                              <button
                                onClick={() => deleteSubtask(todo.id, subtask.id)}
                                className="delete-subtask-button"
                              >
                                ×
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    
                    <div className="todo-actions">
                      <button
                        onClick={() => deleteTodo(todo.id)}
                        className="delete-button"
                        title="削除"
                      >
                        削除
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
