import { NextResponse } from 'next/server';

// Test endpoint that accepts any HTTP method and returns request details
export async function GET(request) {
  return handleRequest(request, 'GET');
}

export async function POST(request) {
  return handleRequest(request, 'POST');
}

export async function PUT(request) {
  return handleRequest(request, 'PUT');
}

export async function DELETE(request) {
  return handleRequest(request, 'DELETE');
}

export async function PATCH(request) {
  return handleRequest(request, 'PATCH');
}

export async function HEAD(request) {
  return handleRequest(request, 'HEAD');
}

export async function OPTIONS(request) {
  return handleRequest(request, 'OPTIONS');
}

async function handleRequest(request, method) {
  try {
    const url = new URL(request.url);
    const headers = Object.fromEntries(request.headers.entries());
    
    let body = null;
    let bodyText = '';
    
    // Only try to read body for methods that typically have one
    if (['POST', 'PUT', 'PATCH'].includes(method)) {
      try {
        bodyText = await request.text();
        if (bodyText) {
          // Try to parse as JSON first
          try {
            body = JSON.parse(bodyText);
          } catch {
            // If not JSON, keep as text
            body = bodyText;
          }
        }
      } catch (error) {
        // If body reading fails, continue without body
        console.warn('Failed to read request body:', error.message);
      }
    }

    const queryParams = Object.fromEntries(url.searchParams.entries());
    
    const response = {
      success: true,
      timestamp: new Date().toISOString(),
      request: {
        method,
        url: url.href,
        pathname: url.pathname,
        queryParams,
        headers,
        body,
        bodySize: bodyText ? bodyText.length : 0
      },
      echo: {
        message: `Successfully received ${method} request`,
        userAgent: headers['user-agent'] || 'Unknown',
        contentType: headers['content-type'] || 'Not specified',
        ip: headers['x-forwarded-for'] || headers['x-real-ip'] || 'Unknown'
      }
    };

    // Add CORS headers for browser testing
    const responseHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, PATCH, HEAD, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
      'Cache-Control': 'no-cache, no-store, must-revalidate'
    };

    // Handle preflight OPTIONS request
    if (method === 'OPTIONS') {
      return new NextResponse(null, { 
        status: 200, 
        headers: responseHeaders 
      });
    }

    // Handle HEAD request (return headers only)
    if (method === 'HEAD') {
      return new NextResponse(null, { 
        status: 200, 
        headers: {
          ...responseHeaders,
          'Content-Type': 'application/json',
          'Content-Length': JSON.stringify(response).length.toString()
        }
      });
    }

    return NextResponse.json(response, {
      status: 200,
      headers: responseHeaders
    });

  } catch (error) {
    console.error('Test endpoint error:', error);
    
    const errorResponse = {
      success: false,
      error: {
        message: 'Internal server error',
        type: error.name || 'UnknownError',
        timestamp: new Date().toISOString()
      },
      request: {
        method,
        url: request.url
      }
    };

    return NextResponse.json(errorResponse, {
      status: 500,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, PATCH, HEAD, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With'
      }
    });
  }
}