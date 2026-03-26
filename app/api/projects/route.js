import { NextResponse } from 'next/server';
import { getDb } from '../../../lib/database.js';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: 'User ID required' }, { status: 400 });
    }

    const db = await getDb();
    const projects = db.prepare(`
      SELECT id, name, description, api_key, created_at, updated_at
      FROM projects 
      WHERE user_id = ? 
      ORDER BY updated_at DESC
    `).all(userId);

    return NextResponse.json({ projects });
  } catch (error) {
    console.error('Error fetching projects:', error);
    return NextResponse.json(
      { error: 'Failed to fetch projects' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { userId, name, description } = body;

    if (!userId || !name) {
      return NextResponse.json(
        { error: 'User ID and name are required' },
        { status: 400 }
      );
    }

    if (name.length > 100) {
      return NextResponse.json(
        { error: 'Name must be less than 100 characters' },
        { status: 400 }
      );
    }

    if (description && description.length > 500) {
      return NextResponse.json(
        { error: 'Description must be less than 500 characters' },
        { status: 400 }
      );
    }

    // Generate API key
    const apiKey = 'pk_' + Math.random().toString(36).substr(2, 40);
    const now = new Date().toISOString();

    const db = await getDb();
    
    // Check if user has active subscription
    const user = db.prepare(`
      SELECT subscription_status, subscription_end 
      FROM users 
      WHERE id = ?
    `).get(userId);

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if (user.subscription_status !== 'active' || 
        new Date(user.subscription_end) < new Date()) {
      return NextResponse.json(
        { error: 'Active subscription required' },
        { status: 403 }
      );
    }

    // Check project limit (max 10 projects per user)
    const projectCount = db.prepare(`
      SELECT COUNT(*) as count 
      FROM projects 
      WHERE user_id = ?
    `).get(userId);

    if (projectCount.count >= 10) {
      return NextResponse.json(
        { error: 'Maximum 10 projects allowed per user' },
        { status: 400 }
      );
    }

    const result = db.prepare(`
      INSERT INTO projects (user_id, name, description, api_key, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(userId, name, description || '', apiKey, now, now);

    const project = db.prepare(`
      SELECT id, name, description, api_key, created_at, updated_at
      FROM projects 
      WHERE id = ?
    `).get(result.lastInsertRowid);

    return NextResponse.json({ project }, { status: 201 });
  } catch (error) {
    console.error('Error creating project:', error);
    return NextResponse.json(
      { error: 'Failed to create project' },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  try {
    const body = await request.json();
    const { projectId, userId, name, description } = body;

    if (!projectId || !userId) {
      return NextResponse.json(
        { error: 'Project ID and User ID are required' },
        { status: 400 }
      );
    }

    if (name && name.length > 100) {
      return NextResponse.json(
        { error: 'Name must be less than 100 characters' },
        { status: 400 }
      );
    }

    if (description && description.length > 500) {
      return NextResponse.json(
        { error: 'Description must be less than 500 characters' },
        { status: 400 }
      );
    }

    const db = await getDb();
    
    // Verify project ownership
    const project = db.prepare(`
      SELECT id FROM projects 
      WHERE id = ? AND user_id = ?
    `).get(projectId, userId);

    if (!project) {
      return NextResponse.json(
        { error: 'Project not found or access denied' },
        { status: 404 }
      );
    }

    const updateFields = [];
    const updateValues = [];

    if (name !== undefined) {
      updateFields.push('name = ?');
      updateValues.push(name);
    }

    if (description !== undefined) {
      updateFields.push('description = ?');
      updateValues.push(description);
    }

    updateFields.push('updated_at = ?');
    updateValues.push(new Date().toISOString());
    updateValues.push(projectId);

    db.prepare(`
      UPDATE projects 
      SET ${updateFields.join(', ')}
      WHERE id = ?
    `).run(...updateValues);

    const updatedProject = db.prepare(`
      SELECT id, name, description, api_key, created_at, updated_at
      FROM projects 
      WHERE id = ?
    `).get(projectId);

    return NextResponse.json({ project: updatedProject });
  } catch (error) {
    console.error('Error updating project:', error);
    return NextResponse.json(
      { error: 'Failed to update project' },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const userId = searchParams.get('userId');

    if (!projectId || !userId) {
      return NextResponse.json(
        { error: 'Project ID and User ID are required' },
        { status: 400 }
      );
    }

    const db = await getDb();
    
    // Verify project ownership
    const project = db.prepare(`
      SELECT id FROM projects 
      WHERE id = ? AND user_id = ?
    `).get(projectId, userId);

    if (!project) {
      return NextResponse.json(
        { error: 'Project not found or access denied' },
        { status: 404 }
      );
    }

    // Delete related API calls first
    db.prepare(`DELETE FROM api_calls WHERE project_id = ?`).run(projectId);
    
    // Delete the project
    db.prepare(`DELETE FROM projects WHERE id = ?`).run(projectId);

    return NextResponse.json({ message: 'Project deleted successfully' });
  } catch (error) {
    console.error('Error deleting project:', error);
    return NextResponse.json(
      { error: 'Failed to delete project' },
      { status: 500 }
    );
  }
}