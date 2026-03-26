'use client';

import { useState, useRef } from 'react';

export default function ApiTester() {
  const [method, setMethod] = useState('GET');
  const [url, setUrl] = useState('');
  const [headers, setHeaders] = useState('{}');
  const [body, setBody] = useState('');
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [responseTime, setResponseTime] = useState(null);
  const responseRef = useRef(null);

  const handleTest = async () => {
    if (!url.trim()) {
      setError('URL is required');
      return;
    }

    setLoading(true);
    setError('');
    setResponse(null);
    setResponseTime(null);

    const startTime = Date.now();

    try {
      // Validate and parse headers
      let parsedHeaders = {};
      if (headers.trim()) {
        try {
          parsedHeaders = JSON.parse(headers);
        } catch (e) {
          throw new Error('Invalid JSON format in headers');
        }
      }

      // Validate JSON body for POST/PUT requests
      let parsedBody = null;
      if (['POST', 'PUT', 'PATCH'].includes(method) && body.trim()) {
        try {
          parsedBody = JSON.parse(body);
        } catch (e) {
          throw new Error('Invalid JSON format in request body');
        }
      }

      const options = {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...parsedHeaders
        }
      };

      if (parsedBody) {
        options.body = JSON.stringify(parsedBody);
      }

      const res = await fetch(url, options);
      const endTime = Date.now();
      setResponseTime(endTime - startTime);

      let responseData;
      const contentType = res.headers.get('content-type');
      
      if (contentType && contentType.includes('application/json')) {
        responseData = await res.json();
      } else {
        responseData = await res.text();
      }

      setResponse({
        status: res.status,
        statusText: res.statusText,
        headers: Object.fromEntries(res.headers.entries()),
        data: responseData
      });

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const copyResponse = () => {
    if (response) {
      navigator.clipboard.writeText(JSON.stringify(response, null, 2));
    }
  };

  const clearAll = () => {
    setUrl('');
    setHeaders('{}');
    setBody('');
    setResponse(null);
    setError('');
    setResponseTime(null);
  };

  const getStatusColor = (status) => {
    if (status >= 200 && status < 300) return 'text-green-600';
    if (status >= 400 && status < 500) return 'text-yellow-600';
    if (status >= 500) return 'text-red-600';
    return 'text-gray-600';
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold mb-6 text-gray-800">API Endpoint Tester</h2>
        
        {/* Request Configuration */}
        <div className="space-y-4">
          {/* Method and URL */}
          <div className="flex gap-4">
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="GET">GET</option>
              <option value="POST">POST</option>
              <option value="PUT">PUT</option>
              <option value="DELETE">DELETE</option>
              <option value="PATCH">PATCH</option>
            </select>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://api.example.com/endpoint"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Headers */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Headers (JSON format)
            </label>
            <textarea
              value={headers}
              onChange={(e) => setHeaders(e.target.value)}
              placeholder='{"Authorization": "Bearer token", "Custom-Header": "value"}'
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 h-20 font-mono text-sm"
            />
          </div>

          {/* Request Body */}
          {['POST', 'PUT', 'PATCH'].includes(method) && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Request Body (JSON format)
              </label>
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder='{"key": "value", "data": [1, 2, 3]}'
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 h-32 font-mono text-sm"
              />
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-2">
            <button
              onClick={handleTest}
              disabled={loading}
              className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {loading ? (
                <>
                  <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></div>
                  Testing...
                </>
              ) : (
                'Send Request'
              )}
            </button>
            <button
              onClick={clearAll}
              className="px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600"
            >
              Clear
            </button>
          </div>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <div className="w-4 h-4 text-red-600 mr-2">⚠️</div>
            <h3 className="text-red-800 font-medium">Error</h3>
          </div>
          <p className="text-red-700 mt-1">{error}</p>
        </div>
      )}

      {/* Response Display */}
      {response && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800">Response</h3>
            <div className="flex items-center gap-4">
              {responseTime && (
                <span className="text-sm text-gray-600">
                  {responseTime}ms
                </span>
              )}
              <button
                onClick={copyResponse}
                className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded transition-colors"
              >
                Copy
              </button>
            </div>
          </div>

          {/* Status */}
          <div className="mb-4">
            <span className="text-sm font-medium text-gray-700">Status: </span>
            <span className={`font-semibold ${getStatusColor(response.status)}`}>
              {response.status} {response.statusText}
            </span>
          </div>

          {/* Response Headers */}
          <div className="mb-4">
            <h4 className="font-medium text-gray-700 mb-2">Response Headers</h4>
            <pre className="bg-gray-50 p-3 rounded text-sm overflow-x-auto border">
              {JSON.stringify(response.headers, null, 2)}
            </pre>
          </div>

          {/* Response Body */}
          <div>
            <h4 className="font-medium text-gray-700 mb-2">Response Body</h4>
            <pre
              ref={responseRef}
              className="bg-gray-50 p-3 rounded text-sm overflow-x-auto max-h-96 overflow-y-auto border font-mono"
            >
              {typeof response.data === 'string' ? 
                response.data : 
                JSON.stringify(response.data, null, 2)
              }
            </pre>
          </div>
        </div>
      )}

      {/* Quick Examples */}
      <div className="bg-gray-50 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Quick Examples</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={() => {
              setMethod('GET');
              setUrl('https://jsonplaceholder.typicode.com/posts/1');
              setHeaders('{}');
              setBody('');
            }}
            className="text-left p-3 bg-white rounded border hover:border-blue-300 transition-colors"
          >
            <div className="font-medium text-blue-600">GET Request</div>
            <div className="text-sm text-gray-600">Fetch a JSON resource</div>
          </button>
          <button
            onClick={() => {
              setMethod('POST');
              setUrl('https://jsonplaceholder.typicode.com/posts');
              setHeaders('{"Content-Type": "application/json"}');
              setBody('{"title": "Test Post", "body": "This is a test", "userId": 1}');
            }}
            className="text-left p-3 bg-white rounded border hover:border-blue-300 transition-colors"
          >
            <div className="font-medium text-blue-600">POST Request</div>
            <div className="text-sm text-gray-600">Create a new resource</div>
          </button>
        </div>
      </div>
    </div>
  );
}