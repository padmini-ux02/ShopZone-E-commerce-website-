import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/api';
import { toast } from 'react-toastify';

const ProfilePage = () => {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: {
      street: user?.address?.street || '',
      city: user?.address?.city || '',
      state: user?.address?.state || '',
      pincode: user?.address?.pincode || '',
      country: user?.address?.country || 'India',
    },
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (['street', 'city', 'state', 'pincode', 'country'].includes(name)) {
      setForm((p) => ({ ...p, address: { ...p.address, [name]: value } }));
    } else {
      setForm((p) => ({ ...p, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await authService.updateProfile(form);
      updateUser(data.user);
      toast.success('Profile updated successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-8 col-lg-6">
          <div className="card border-0 shadow-sm rounded-4">
            <div className="card-header bg-dark text-white text-center py-4 rounded-top-4">
              <div
                className="rounded-circle bg-warning text-dark fw-bold d-flex align-items-center justify-content-center mx-auto mb-3"
                style={{ width: 72, height: 72, fontSize: 28 }}
              >
                {user?.name?.[0]?.toUpperCase()}
              </div>
              <h5 className="fw-bold mb-0">{user?.name}</h5>
              <small className="text-secondary">{user?.email}</small>
              <div className="mt-2">
                <span className={`badge ${user?.role === 'admin' ? 'bg-danger' : 'bg-primary'}`}>
                  {user?.role?.toUpperCase()}
                </span>
              </div>
            </div>

            <div className="card-body p-4">
              <h6 className="fw-bold mb-3">Edit Profile</h6>
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Full Name</label>
                  <input type="text" name="name" className="form-control" value={form.name}
                    onChange={handleChange} required id="profile-name" />
                </div>
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Phone</label>
                  <input type="tel" name="phone" className="form-control" value={form.phone}
                    onChange={handleChange} id="profile-phone" placeholder="+91 XXXXX XXXXX" />
                </div>
                <hr className="my-3" />
                <h6 className="fw-bold mb-3">Delivery Address</h6>
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Street</label>
                  <input type="text" name="street" className="form-control" value={form.address.street}
                    onChange={handleChange} id="profile-street" />
                </div>
                <div className="row g-3 mb-3">
                  <div className="col-6">
                    <label className="form-label small fw-semibold">City</label>
                    <input type="text" name="city" className="form-control" value={form.address.city}
                      onChange={handleChange} id="profile-city" />
                  </div>
                  <div className="col-6">
                    <label className="form-label small fw-semibold">State</label>
                    <input type="text" name="state" className="form-control" value={form.address.state}
                      onChange={handleChange} id="profile-state" />
                  </div>
                </div>
                <div className="row g-3 mb-4">
                  <div className="col-6">
                    <label className="form-label small fw-semibold">PIN Code</label>
                    <input type="text" name="pincode" className="form-control" value={form.address.pincode}
                      onChange={handleChange} id="profile-pincode" />
                  </div>
                  <div className="col-6">
                    <label className="form-label small fw-semibold">Country</label>
                    <input type="text" name="country" className="form-control" value={form.address.country}
                      onChange={handleChange} id="profile-country" />
                  </div>
                </div>
                <button type="submit" className="btn btn-warning w-100 fw-bold py-2"
                  disabled={loading} id="btn-save-profile">
                  {loading ? <><span className="spinner-border spinner-border-sm me-2"></span>Saving...</> : 'Save Changes'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
