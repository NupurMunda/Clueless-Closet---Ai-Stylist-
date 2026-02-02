import { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { wardrobeApi } from '../services/apiClient';

/**
 * Debug component to test authentication
 * Add this temporarily to your app to see auth status
 *
 * Usage: <AuthDebug />
 */
export function AuthDebug() {
  const { user, isAuthenticated } = useAuth();
  const [testResult, setTestResult] = useState<string>('');
  const [cookies, setCookies] = useState<string>('');
  const [hasToken, setHasToken] = useState(false);

  useEffect(() => {
    // Check for token in localStorage
    const token = localStorage.getItem('auth_token');
    setHasToken(!!token);

    // Check cookies
    setCookies(document.cookie || 'No cookies found');
  }, [user]);

  const testAPICall = async () => {
    setTestResult('Testing...');
    try {
      const response = await wardrobeApi.getAll();
      setTestResult(`✅ Success! Got ${response.data.length || 0} items`);
    } catch (error: any) {
      if (error.response?.status === 401) {
        setTestResult('❌ 401 Error - Not authenticated. Check logs in browser console.');
      } else {
        setTestResult(`❌ Error: ${error.message}`);
      }
    }
  };

  return (
    <div style={{
      position: 'fixed',
      bottom: '10px',
      right: '10px',
      background: '#1a1a1a',
      color: '#fff',
      padding: '15px',
      borderRadius: '8px',
      maxWidth: '400px',
      fontSize: '12px',
      zIndex: 9999,
      boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
      fontFamily: 'monospace',
    }}>
      <h3 style={{ margin: '0 0 10px 0', fontSize: '14px' }}>🔍 Auth Debug</h3>

      <div style={{ marginBottom: '10px' }}>
        <strong>Status:</strong>{' '}
        {isAuthenticated ? (
          <span style={{ color: '#4ade80' }}>✅ Authenticated</span>
        ) : (
          <span style={{ color: '#f87171' }}>❌ Not authenticated</span>
        )}
      </div>

      {user && (
        <div style={{ marginBottom: '10px' }}>
          <strong>User:</strong> {user.email}
        </div>
      )}

      <div style={{ marginBottom: '10px' }}>
        <strong>Token in localStorage:</strong>{' '}
        {hasToken ? (
          <span style={{ color: '#4ade80' }}>✅ Yes</span>
        ) : (
          <span style={{ color: '#f87171' }}>❌ No</span>
        )}
      </div>

      <div style={{ marginBottom: '10px', wordBreak: 'break-all' }}>
        <strong>Cookies:</strong>
        <div style={{
          background: '#2a2a2a',
          padding: '5px',
          marginTop: '5px',
          borderRadius: '4px',
          maxHeight: '60px',
          overflow: 'auto'
        }}>
          {cookies}
        </div>
      </div>

      <button
        onClick={testAPICall}
        style={{
          background: '#3b82f6',
          color: '#fff',
          border: 'none',
          padding: '8px 12px',
          borderRadius: '4px',
          cursor: 'pointer',
          width: '100%',
          marginBottom: '5px',
        }}
      >
        Test API Call
      </button>

      {testResult && (
        <div style={{
          marginTop: '10px',
          padding: '8px',
          background: '#2a2a2a',
          borderRadius: '4px',
        }}>
          {testResult}
        </div>
      )}

      <div style={{ marginTop: '10px', fontSize: '10px', color: '#888' }}>
        Check browser console for detailed logs
      </div>
    </div>
  );
}
