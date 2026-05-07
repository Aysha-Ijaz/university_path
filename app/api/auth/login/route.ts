import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { createClient } from '@/lib/supabase/server'
import { cookies } from 'next/headers'

export async function POST(request: Request) {
  try {
    const { email, password, rememberMe } = await request.json()

    // Validate inputs
    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      )
    }

    const supabase = await createClient()

    // Get user by email
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('user_id, full_name, email, password_hash, is_active, is_verified, role_id, profile_picture, locked_until')
      .eq('email', email.toLowerCase())
      .single()

    if (userError || !user) {
      // Log failed attempt
      await supabase.from('login_attempts').insert({
        email: email.toLowerCase(),
        ip_address: '0.0.0.0', // In production, get from headers
        was_successful: false,
        failure_reason: 'user_not_found',
      })

      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      )
    }

    // Check if account is locked
    if (user.locked_until && new Date(user.locked_until) > new Date()) {
      return NextResponse.json(
        { error: 'Account is temporarily locked. Please try again later.' },
        { status: 403 }
      )
    }

    // Check if account is active
    if (!user.is_active) {
      return NextResponse.json(
        { error: 'Your account has been deactivated. Please contact support.' },
        { status: 403 }
      )
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password_hash)

    if (!isValidPassword) {
      // Log failed attempt
      await supabase.from('login_attempts').insert({
        email: email.toLowerCase(),
        ip_address: '0.0.0.0',
        was_successful: false,
        failure_reason: 'wrong_password',
      })

      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      )
    }

    // Generate session token
    const sessionToken = generateSessionToken()
    const expiresAt = new Date()
    expiresAt.setDate(expiresAt.getDate() + (rememberMe ? 30 : 7)) // 30 days if remember me, else 7 days

    // Create session
    await supabase.from('user_sessions').insert({
      user_id: user.user_id,
      token: sessionToken,
      device_info: request.headers.get('user-agent') || 'Unknown',
      ip_address: '0.0.0.0',
      expires_at: expiresAt.toISOString(),
      is_active: true,
    })

    // Update last login
    await supabase
      .from('users')
      .update({
        last_login: new Date().toISOString(),
        last_active: new Date().toISOString(),
      })
      .eq('user_id', user.user_id)

    // Log successful attempt
    await supabase.from('login_attempts').insert({
      email: email.toLowerCase(),
      ip_address: '0.0.0.0',
      was_successful: true,
    })

    // Set session cookie
    const cookieStore = await cookies()
    cookieStore.set('session_token', sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      expires: expiresAt,
      path: '/',
    })

    // Get role name
    const { data: role } = await supabase
      .from('roles')
      .select('role_name')
      .eq('role_id', user.role_id)
      .single()

    return NextResponse.json({
      success: true,
      message: 'Login successful!',
      user: {
        id: user.user_id,
        fullName: user.full_name,
        email: user.email,
        role: role?.role_name || 'Student',
        profilePicture: user.profile_picture,
        isVerified: user.is_verified,
      },
    })
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json(
      { error: 'An unexpected error occurred' },
      { status: 500 }
    )
  }
}

function generateSessionToken(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  let token = ''
  for (let i = 0; i < 64; i++) {
    token += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return token
}
