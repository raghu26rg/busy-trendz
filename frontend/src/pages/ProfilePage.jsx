import React, { useEffect, useState } from 'react'
import { changePassword, getProfile, updateProfile } from '../api/userApi'

export default function ProfilePage() {
  const [profile, setProfile] = useState(null)
  const [error, setError] = useState('')

  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')

  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')

  const [savingProfile, setSavingProfile] = useState(false)
  const [changingPassword, setChangingPassword] = useState(false)

  async function load() {
    setError('')
    try {
      const res = await getProfile()
      setProfile(res.data)
      setUsername(res.data.username || '')
      setEmail(res.data.email || '')
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load profile')
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function onSaveProfile(e) {
    e.preventDefault()
    setError('')
    setSavingProfile(true)
    try {
      const res = await updateProfile({ username, email })
      setProfile(res.data)
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to update profile')
    } finally {
      setSavingProfile(false)
    }
  }

  async function onChangePassword(e) {
    e.preventDefault()
    setError('')
    setChangingPassword(true)
    try {
      await changePassword({ oldPassword, newPassword })
      setOldPassword('')
      setNewPassword('')
      await load()
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to change password')
    } finally {
      setChangingPassword(false)
    }
  }

  return (
    <div className="container">
      <h2 className="section-title">My Account</h2>
      {error ? <div className="error">{error}</div> : null}

      {!profile ? <p className="muted">Loading...</p> : null}

      {profile ? (
        <>
          <div className="card" style={{ marginBottom: 16, padding: 14 }}>
            <h3>Account Details</h3>
            <p className="muted">Role: {profile.role}</p>
            <form className="form" onSubmit={onSaveProfile}>
              <label>Username</label>
              <input value={username} onChange={(e) => setUsername(e.target.value)} />

              <label>Email</label>
              <input value={email} onChange={(e) => setEmail(e.target.value)} />

              <button className="btn btn-primary" type="submit" disabled={savingProfile}>
                {savingProfile ? 'Saving...' : 'Save'}
              </button>
            </form>
          </div>

          <div className="card" style={{ padding: 14 }}>
            <h3>Change Password</h3>
            <form className="form" onSubmit={onChangePassword}>
              <label>Old Password</label>
              <input
                type="password"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
              />

              <label>New Password</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />

              <button className="btn btn-primary" type="submit" disabled={changingPassword}>
                {changingPassword ? 'Changing...' : 'Update Password'}
              </button>
            </form>
          </div>
        </>
      ) : null}
    </div>
  )
}

