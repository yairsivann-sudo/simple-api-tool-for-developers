'use client';

import { useState, useEffect } from 'react';
import ApiTester from '@/components/ApiTester';
import Documentation from '@/components/Documentation';

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState('tester');
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [requestCount, setRequestCount] = useState(0);
  const [requestLimit] = useState(100); // Free tier limit

  useEffect(() => {
    loadProjects();
    checkSubscriptionStatus();
    loadRequestCount();
  }, []);

  const loadProjects = async () => {
    try {
      const response = await fetch('/api/projects');
      if (!response.ok) throw new Error('Failed to load projects');
      const data = await response.json();
      setProjects(data);
      if (data.length > 0 && !selectedProject) {
        setSelectedProject(data[0]);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const checkSubscriptionStatus = () => {
    // Check if user has active subscription from localStorage or API
    const subscription = localStorage.getItem('subscription_active');
    setIsSubscribed(subscription === 'true');
  };

  const loadRequestCount = () => {
    const count = parseInt(localStorage.getItem('request_count') || '0');
    setRequestCount(count);
  };

  const createProject = async () => {
    const name = prompt('Enter project name:');
    if (!name) return;

    try {
      const response = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name })
      });
      if (!response.ok) throw new Error('Failed to create project');
      const newProject = await response.json();
      setProjects([...projects, newProject]);
      setSelectedProject(newProject);
    } catch (err) {
      alert('Error creating project: ' + err.message);
    }
  };

  const deleteProject = async (projectId) => {
    if (!confirm('Are you sure you want to delete this project?')) return;

    try {
      const response = await fetch(`/api/projects?id=${projectId}`, {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error('Failed to delete project');
      const updatedProjects = projects.filter(p => p.id !== projectId);
      setProjects(updatedProjects);
      if (selectedProject?.id === projectId) {
        setSelectedProject(updatedProjects[0] || null);
      }
    } catch (err) {
      alert('Error deleting project: ' + err.message);
    }
  };

  const handleStripeCheckout = async () => {
    try {
      const response = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      const { url } = await response.json();
      window.location.href = url;
    } catch (err) {
      alert('Error starting checkout: ' + err.message);
    }
  };

  const onRequestMade = () => {
    const newCount = requestCount + 1;
    setRequestCount(newCount);
    localStorage.setItem('request_count', newCount.toString());
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-xl mb-4">⚠️ Error</div>
          <p className="text-gray-600">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="mt-4 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold text-gray-900">API Dashboard</h1>
              {!isSubscribed && (
                <span className="bg-orange-100 text-orange-800 text-sm px-2 py-1 rounded-full">
                  Free Plan ({requestCount}/{requestLimit} requests)
                </span>
              )}
              {isSubscribed && (
                <span className="bg-green-100 text-green-800 text-sm px-2 py-1 rounded-full">
                  Pro Plan
                </span>
              )}
            </div>
            <div className="flex items-center space-x-4">
              {!isSubscribed && requestCount >= requestLimit && (
                <button
                  onClick={handleStripeCheckout}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Upgrade to Pro - $9/mo
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-12 gap-6">
          {/* Sidebar */}
          <div className="col-span-12 lg:col-span-3">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Projects</h2>
                <button
                  onClick={createProject}
                  className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
                >
                  + New
                </button>
              </div>
              <div className="space-y-2">
                {projects.length === 0 ? (
                  <p className="text-gray-500 text-sm">No projects yet</p>
                ) : (
                  projects.map(project => (
                    <div
                      key={project.id}
                      className={`p-3 rounded cursor-pointer flex items-center justify-between ${
                        selectedProject?.id === project.id
                          ? 'bg-blue-50 border-2 border-blue-200'
                          : 'hover:bg-gray-50 border-2 border-transparent'
                      }`}
                      onClick={() => setSelectedProject(project)}
                    >
                      <span className="text-sm font-medium text-gray-900">
                        {project.name}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteProject(project.id);
                        }}
                        className="text-red-500 hover:text-red-700 text-xs"
                      >
                        ✕
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="col-span-12 lg:col-span-9">
            {/* Rate Limit Warning */}
            {!isSubscribed && requestCount >= requestLimit * 0.9 && (
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-6">
                <div className="flex items-center">
                  <div className="text-orange-500 mr-3">⚠️</div>
                  <div>
                    <p className="text-orange-800 font-medium">
                      You're approaching your request limit ({requestCount}/{requestLimit})
                    </p>
                    <p className="text-orange-700 text-sm">
                      Upgrade to Pro for unlimited requests and premium features.
                    </p>
                  </div>
                  <button
                    onClick={handleStripeCheckout}
                    className="ml-auto bg-orange-600 text-white px-4 py-2 rounded hover:bg-orange-700"
                  >
                    Upgrade Now
                  </button>
                </div>
              </div>
            )}

            {/* Tabs */}
            <div className="bg-white rounded-lg shadow">
              <div className="border-b border-gray-200">
                <nav className="-mb-px flex space-x-8 px-6">
                  <button
                    onClick={() => setActiveTab('tester')}
                    className={`py-4 px-1 border-b-2 font-medium text-sm ${
                      activeTab === 'tester'
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    API Tester
                  </button>
                  <button
                    onClick={() => setActiveTab('docs')}
                    className={`py-4 px-1 border-b-2 font-medium text-sm ${
                      activeTab === 'docs'
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    Documentation
                  </button>
                </nav>
              </div>

              <div className="p-6">
                {activeTab === 'tester' && (
                  <ApiTester 
                    project={selectedProject}
                    onRequestMade={onRequestMade}
                    canMakeRequest={isSubscribed || requestCount < requestLimit}
                  />
                )}
                {activeTab === 'docs' && <Documentation />}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}