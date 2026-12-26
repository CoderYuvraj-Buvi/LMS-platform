import { useContext, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { AppContext } from '../../context/AppContext';
import Loading from '../../components/student/Loading';
import Footer from '../../components/student/Footer';

const Checkout = () => {
  const { purchaseId } = useParams();
  const {
    backendUrl,
    currency,
    getToken,
    navigate,
    userData,
    fetchUserData,
    fetchUserEnrolledCourses,
    fetchAllCourses,
  } = useContext(AppContext);

  const [checkout, setCheckout] = useState(null);
  const [isConfirming, setIsConfirming] = useState(false);

  useEffect(() => {
    const loadCheckout = async () => {
      try {
        const token = await getToken();
        if (!token) {
          toast.warn('Please sign in to complete checkout');
          navigate('/');
          return;
        }

        const { data } = await axios.get(`${backendUrl}/api/user/checkout/${purchaseId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (data.success) {
          setCheckout(data.checkout);
        } else {
          toast.error(data.message || 'Checkout session not found');
          navigate('/');
        }
      } catch (error) {
        toast.error(error.response?.data?.message || error.message);
        navigate('/');
      }
    };

    loadCheckout();
  }, [purchaseId, backendUrl, getToken, navigate]);

  const handleConfirmPayment = async () => {
    try {
      setIsConfirming(true);
      const token = await getToken();
      const { data } = await axios.post(
        `${backendUrl}/api/user/confirm-payment`,
        { purchaseId },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (data.success) {
        toast.success(data.message || 'Payment confirmed!');
        await Promise.all([fetchUserData(), fetchUserEnrolledCourses(), fetchAllCourses()]);
        navigate(data.redirectUrl || '/loading/my-enrollments');
      } else {
        toast.error(data.message || 'Could not confirm payment');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    } finally {
      setIsConfirming(false);
    }
  };

  if (!checkout) return <Loading />;

  const discountAmount = Number((checkout.coursePrice - checkout.amount).toFixed(2));

  return (
    <>
      <div className="min-h-[80vh] bg-gray-50 py-12 px-4 sm:px-8 md:px-24">
        <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-8 items-start">
          {/* Order Summary */}
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
            <p className="text-xs uppercase tracking-wider text-gray-400 font-semibold mb-3">
              Order Summary
            </p>
            <div className="flex gap-4 items-center pb-5 border-b border-gray-100">
              <img
                src={checkout.courseThumbnail}
                alt={checkout.courseTitle}
                className="w-24 h-16 object-cover rounded-lg border"
              />
              <div>
                <h2 className="text-base font-semibold text-gray-800">{checkout.courseTitle}</h2>
                <p className="text-xs text-gray-500 mt-0.5">By {checkout.educatorName}</p>
              </div>
            </div>

            <div className="space-y-2.5 py-4 text-sm text-gray-600 border-b border-gray-100">
              <div className="flex justify-between">
                <span>Course Price</span>
                <span>{currency}{checkout.coursePrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-emerald-600">
                <span>Discount ({checkout.discount}%)</span>
                <span>-{currency}{discountAmount.toFixed(2)}</span>
              </div>
            </div>

            <div className="flex justify-between items-center pt-4 text-gray-900 font-semibold text-lg">
              <span>Total Due</span>
              <span>{currency}{Number(checkout.amount).toFixed(2)}</span>
            </div>
          </div>

          {/* Demo Payment Confirmation */}
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-xl font-semibold text-gray-800">Checkout</h1>
              <span className="text-xs bg-blue-50 text-blue-700 px-2.5 py-1 rounded-full font-medium">
                Demo Checkout
              </span>
            </div>

            <div className="space-y-3 text-sm text-gray-600 mb-6">
              <div>
                <p className="text-xs font-medium text-gray-500 mb-1">Student Account</p>
                <div className="border border-gray-200 rounded-lg px-3 py-2 bg-gray-50 text-gray-800">
                  <p className="font-medium">{userData?.name || 'Demo Student'}</p>
                  <p className="text-xs text-gray-500">{userData?.email || ''}</p>
                </div>
              </div>

              <div>
                <p className="text-xs font-medium text-gray-500 mb-1">Payment Method</p>
                <div className="border border-gray-200 rounded-lg px-3 py-2.5 bg-gray-50 flex items-center justify-between">
                  <span className="text-gray-800 font-medium">Instant Demo Confirmation</span>
                  <span className="text-xs text-emerald-600 font-medium">No Charge</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              disabled={isConfirming}
              onClick={handleConfirmPayment}
              className="w-full py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium transition disabled:opacity-60"
            >
              {isConfirming
                ? 'Processing Payment...'
                : `Confirm Payment (${currency}${Number(checkout.amount).toFixed(2)})`}
            </button>

            <button
              type="button"
              disabled={isConfirming}
              onClick={() => navigate(`/course/${checkout.courseId}`)}
              className="w-full mt-3 py-2.5 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 text-sm font-medium transition"
            >
              Cancel &amp; Return to Course
            </button>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default Checkout;
