import Blink from './Blink';

const ProfileNav = () => {
  return (
    <div className="profile-nav-container">
      <Blink to="/profile"><span>Profile</span></Blink>
      <Blink to="/order-history"><span>Order History</span></Blink>
      <Blink to="/addresses"><span>Delivery Address</span></Blink>
      <Blink to="/osudpotro-reward"><span>osudpotro Rewards</span></Blink>
      <Blink to="/my-prescription"><span>My Prescription</span></Blink>
      <Blink to="/submit-complain"><span>Submit Complain</span></Blink>
    </div>
  );
};

export default ProfileNav;
