import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import App from './App';

// ローカルストレージのモック
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};
Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

// 通知APIのモック
Object.defineProperty(window, 'Notification', {
  value: jest.fn(),
  writable: true,
});

describe('App', () => {
  beforeEach(() => {
    localStorageMock.getItem.mockClear();
    localStorageMock.setItem.mockClear();
  });

  test('アプリケーションが正常にレンダリングされる', () => {
    render(<App />);
    expect(screen.getByText('🚀 高度なTODO管理アプリ')).toBeInTheDocument();
  });

  test('新しいタスクを追加できる', async () => {
    render(<App />);
    
    const input = screen.getByPlaceholderText('新しいタスクを入力してください');
    const addButton = screen.getByText('追加');
    
    fireEvent.change(input, { target: { value: 'テストタスク' } });
    fireEvent.click(addButton);
    
    await waitFor(() => {
      expect(screen.getByText('テストタスク')).toBeInTheDocument();
    });
  });

  test('タスクの完了状態を切り替えられる', async () => {
    render(<App />);
    
    // タスクを追加
    const input = screen.getByPlaceholderText('新しいタスクを入力してください');
    const addButton = screen.getByText('追加');
    
    fireEvent.change(input, { target: { value: 'テストタスク' } });
    fireEvent.click(addButton);
    
    await waitFor(() => {
      expect(screen.getByText('テストタスク')).toBeInTheDocument();
    });
    
    // タスクを完了にする
    const checkbox = screen.getByLabelText(/テストタスクを完了にする/);
    fireEvent.click(checkbox);
    
    await waitFor(() => {
      expect(checkbox).toBeChecked();
    });
  });

  test('タスクを削除できる', async () => {
    render(<App />);
    
    // タスクを追加
    const input = screen.getByPlaceholderText('新しいタスクを入力してください');
    const addButton = screen.getByText('追加');
    
    fireEvent.change(input, { target: { value: 'テストタスク' } });
    fireEvent.click(addButton);
    
    await waitFor(() => {
      expect(screen.getByText('テストタスク')).toBeInTheDocument();
    });
    
    // タスクを削除
    const deleteButton = screen.getByText('削除');
    fireEvent.click(deleteButton);
    
    await waitFor(() => {
      expect(screen.queryByText('テストタスク')).not.toBeInTheDocument();
    });
  });

  test('検索機能が動作する', async () => {
    render(<App />);
    
    // 複数のタスクを追加
    const input = screen.getByPlaceholderText('新しいタスクを入力してください');
    const addButton = screen.getByText('追加');
    
    fireEvent.change(input, { target: { value: 'テストタスク1' } });
    fireEvent.click(addButton);
    
    fireEvent.change(input, { target: { value: 'テストタスク2' } });
    fireEvent.click(addButton);
    
    await waitFor(() => {
      expect(screen.getByText('テストタスク1')).toBeInTheDocument();
      expect(screen.getByText('テストタスク2')).toBeInTheDocument();
    });
    
    // 検索
    const searchInput = screen.getByPlaceholderText('タスクを検索...');
    fireEvent.change(searchInput, { target: { value: 'テストタスク1' } });
    
    await waitFor(() => {
      expect(screen.getByText('テストタスク1')).toBeInTheDocument();
      expect(screen.queryByText('テストタスク2')).not.toBeInTheDocument();
    });
  });

  test('フィルタ機能が動作する', async () => {
    render(<App />);
    
    // タスクを追加して完了にする
    const input = screen.getByPlaceholderText('新しいタスクを入力してください');
    const addButton = screen.getByText('追加');
    
    fireEvent.change(input, { target: { value: 'テストタスク' } });
    fireEvent.click(addButton);
    
    await waitFor(() => {
      expect(screen.getByText('テストタスク')).toBeInTheDocument();
    });
    
    // タスクを完了にする
    const checkbox = screen.getByLabelText(/テストタスクを完了にする/);
    fireEvent.click(checkbox);
    
    await waitFor(() => {
      expect(checkbox).toBeChecked();
    });
    
    // 完了済みフィルタを適用
    const filterSelect = screen.getByLabelText('タスクをフィルタ');
    fireEvent.change(filterSelect, { target: { value: 'completed' } });
    
    await waitFor(() => {
      expect(screen.getByText('テストタスク')).toBeInTheDocument();
    });
  });

  test('ダークモード切り替えが動作する', () => {
    render(<App />);
    
    const themeToggle = screen.getByTitle('ダークモード切り替え');
    expect(themeToggle).toBeInTheDocument();
    
    fireEvent.click(themeToggle);
    
    // ダークモードが適用されているかチェック
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  test('統計情報が正しく表示される', async () => {
    render(<App />);
    
    // タスクを追加
    const input = screen.getByPlaceholderText('新しいタスクを入力してください');
    const addButton = screen.getByText('追加');
    
    fireEvent.change(input, { target: { value: 'テストタスク' } });
    fireEvent.click(addButton);
    
    await waitFor(() => {
      expect(screen.getByText('1')).toBeInTheDocument(); // 総タスク数
      expect(screen.getByText('0')).toBeInTheDocument(); // 完了済み
      expect(screen.getByText('1')).toBeInTheDocument(); // 未完了
    });
  });

  test('キーボードショートカットが動作する', () => {
    render(<App />);
    
    // Ctrl+N でタスク入力にフォーカス
    fireEvent.keyDown(document, { key: 'n', ctrlKey: true });
    
    const input = screen.getByPlaceholderText('新しいタスクを入力してください');
    expect(input).toHaveFocus();
  });

  test('エラーハンドリングが動作する', async () => {
    // ローカルストレージのエラーをシミュレート
    localStorageMock.getItem.mockImplementation(() => {
      throw new Error('Storage error');
    });
    
    render(<App />);
    
    await waitFor(() => {
      expect(screen.getByText(/データの読み込みに失敗しました/)).toBeInTheDocument();
    });
  });
});
