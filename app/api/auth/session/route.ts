import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { cookies } from 'next/headers'

export async function GET() {
  try {
    const cookieStore = await cookies()
    const sessionToken = cookieStore.get('session_token')?.value

    if (!sessionToken) {
      return NextResponse.json({ user: null })
    }

    const supabase = await createClient()

    // Get session from database
    const { data: session, error: sessionError } = await supabase
      .from('user_sessions')
      .select('user_id, expires_at, is_active')
      .eq('token', sessionToken)
      .eq('is_active', true)
      .single()

    if (sessionError || !session) {
      cookieStore.delete('session_token')
      return NextResponse.json({ user: null })
    }

    // Check if session expired
    if (new Date(session.expires_at) < new Date()) {
      await supabase
        .from('user_sessions')
        .update({ is_active: false })
        .eq('token', sessionToken)
      
      cookieStore.delete('session_token')
      return NextResponse.json({ user: null })
    }

    // Get user data
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('user_id, full_name, email, is_active, is_verified, role_id, profile_picture, streak_days')
      .eq('user_id', session.user_id)
      .single()

    if (userError || !user || !user.is_active) {
      cookieStore.delete('session_token')
      return NextResponse.json({ user: null })
    }

    // Update last_active
    await supabase
      .from('users')
      .update({ last_active: new Date().toISOString() })
      .eq('user_id', user.user_id)

    // Get role name
    const { data: role } = await supabase
      .from('roles')
      .select('role_name')
      .eq('role_id', user.role_id)
      .single()

    return NextResponse.json({
      user: {
        id: user.user_id,
        fullName: user.full_name,
        email: user.email,
        role: role?.role_name || 'Student',
        profilePicture: user.profile_picture,
        isVerified: user.is_verified,
        streakDays: user.streak_days,
      },
    })
  } catch (error) {
    console.error('Session error:', error)
    return NextResponse.json({ user: null })
  }
}
