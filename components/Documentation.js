'use client';

import { useState, useEffect } from 'react';

const Documentation = () => {
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/projects');
      if (!response.ok) throw new Error('Failed to fetch projects');
      const data = await response.json();
      setProjects(data.projects || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const generateDocumentation = (project) => {
    if (!project || !project.endpoints) return '';
    
    return project.endpoints.map(endpoint => {
      const method = endpoint.method || 'GET';
      const url = endpoint.url || '/';
      const description = endpoint.description || 'No description provided';
      const parameters = endpoint.parameters || [];
      const responses = endpoint.responses || [];
      
      return {
        method,
        url,
        description,
        parameters,
        responses
      };
    });
  };

  const exportDocumentation = (format = 'markdown') => {
    if (!selectedProject) return;
    
    const docs = generateDocumentation(selectedProject);
    let content = '';
    
    if (format === 'markdown') {
      content = `# ${selectedProject.name} API Documentation\n\n`;
      content += `${selectedProject.description || 'API Documentation'}\n\n`;
      
      docs.forEach(endpoint => {
        content += `## ${endpoint.method} ${endpoint.url}\n\n`;
        content += `${endpoint.description}\n\n`;
        
        if (endpoint.parameters.length > 0) {
          content += `### Parameters\n\n`;
          endpoint.parameters.forEach(param => {
            content += `- **${param.name}** (${param.type}): ${param.description}\n`;
          });
          content += '\n';
        }
        
        if (endpoint.responses.length > 0) {
          content += `### Responses\n\n`;
          endpoint.responses.forEach(response => {
            content += `- **${response.status}**: ${response.description}\n`;
          });
          content += '\n';
        }
      });
    } else if (format === 'json') {
      content = JSON.stringify({
        name: selectedProject.name,
        description: selectedProject.description,
        endpoints: docs
      }, null, 2);
    }
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedProject.name}-docs.${format === 'json' ? 'json' : 'md'}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      alert('Documentation copied to clipboard!');
    } catch (err) {
      console.error('Failed to copy to clipboard:', err);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-800">Error: {error}</p>
        <button 
          onClick={fetchProjects}
          className="mt-2 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">API Documentation Generator</h2>
        <p className="text-gray-600 mb-6">
          Generate beautiful documentation for your API projects. Select a project to view and export its documentation.
        </p>
        
        {projects.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500 mb-4">No projects found. Create a project first to generate documentation.</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Project
              </label>
              <select 
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={selectedProject?.id || ''}
                onChange={(e) => {
                  const project = projects.find(p => p.id === parseInt(e.target.value));
                  setSelectedProject(project);
                }}
              >
                <option value="">Choose a project...</option>
                {projects.map(project => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </select>
            </div>
            
            {selectedProject && (
              <div className="space-y-4">
                <div className="flex gap-2">
                  <button 
                    onClick={() => exportDocumentation('markdown')}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Export as Markdown
                  </button>
                  <button 
                    onClick={() => exportDocumentation('json')}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    Export as JSON
                  </button>
                </div>
                
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {selectedProject.name} Documentation Preview
                    </h3>
                    <button 
                      onClick={() => {
                        const docs = generateDocumentation(selectedProject);
                        let content = `# ${selectedProject.name} API Documentation\n\n`;
                        content += `${selectedProject.description || 'API Documentation'}\n\n`;
                        docs.forEach(endpoint => {
                          content += `## ${endpoint.method} ${endpoint.url}\n${endpoint.description}\n\n`;
                        });
                        copyToClipboard(content);
                      }}
                      className="px-3 py-1 text-sm bg-gray-200 text-gray-700 rounded hover:bg-gray-300 transition-colors"
                    >
                      Copy
                    </button>
                  </div>
                  
                  {selectedProject.endpoints && selectedProject.endpoints.length > 0 ? (
                    <div className="space-y-6">
                      {generateDocumentation(selectedProject).map((endpoint, index) => (
                        <div key={index} className="border-l-4 border-blue-500 pl-4">
                          <div className="flex items-center gap-2 mb-2">
                            <span className={`px-2 py-1 text-xs font-semibold rounded ${
                              endpoint.method === 'GET' ? 'bg-green-100 text-green-800' :
                              endpoint.method === 'POST' ? 'bg-blue-100 text-blue-800' :
                              endpoint.method === 'PUT' ? 'bg-yellow-100 text-yellow-800' :
                              endpoint.method === 'DELETE' ? 'bg-red-100 text-red-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {endpoint.method}
                            </span>
                            <code className="text-sm bg-gray-100 px-2 py-1 rounded">
                              {endpoint.url}
                            </code>
                          </div>
                          <p className="text-gray-700 text-sm mb-3">{endpoint.description}</p>
                          
                          {endpoint.parameters.length > 0 && (
                            <div className="mb-3">
                              <h4 className="text-sm font-semibold text-gray-800 mb-2">Parameters:</h4>
                              <ul className="text-sm text-gray-600 space-y-1">
                                {endpoint.parameters.map((param, paramIndex) => (
                                  <li key={paramIndex}>
                                    <code className="text-xs bg-gray-100 px-1 rounded">{param.name}</code> 
                                    ({param.type}): {param.description}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                          
                          {endpoint.responses.length > 0 && (
                            <div>
                              <h4 className="text-sm font-semibold text-gray-800 mb-2">Responses:</h4>
                              <ul className="text-sm text-gray-600 space-y-1">
                                {endpoint.responses.map((response, responseIndex) => (
                                  <li key={responseIndex}>
                                    <code className="text-xs bg-gray-100 px-1 rounded">{response.status}</code>: 
                                    {response.description}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 italic">No endpoints defined for this project.</p>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Documentation;