import React, { useState, useEffect } from 'react';
import { useStripe, useElements, CardElement, Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { ArrowLeft, CreditCard, Calendar, Clock, User } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';

const apiUrl = import.meta.env.VITE_API_URL;
const publicKey = import.meta.env.VITE_STRIPE_PUBLIC_kEY;

const stripePromise = loadStripe(publicKey);

const CARD_ELEMENT_OPTIONS = {
  style: {
    base: {
      color: '#32325d',
      fontFamily: '"Helvetica Neue", Helvetica, sans-serif',
      fontSmoothing: 'antialiased',
      fontSize: '16px',
      '::placeholder': {
        color: '#aab7c4'
      }
    },
    invalid: {
      color: '#fa755a',
      iconColor: '#fa755a'
    }
  }
};

const PaymentForm = () => {
  const navigate = useNavigate();
  const [sessionData, setSessionData] = useState(null);
  const [agreeToTerms, setAgreeToTerms] = useState(false);
  const [loading, setLoading] = useState(true); 
  const [cardholderName, setCardholderName] = useState('');
  const [allSessions, setAllSessions] = useState([]);
  const [error, setError] = useState(null);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const stripe = useStripe();
  const elements = useElements();
  const location = useLocation();

  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    const userId = queryParams.get('userId');
    const sessionId = queryParams.get('sessionId');

    if (userId && sessionId) {
      fetchUnpaidSessions(userId, sessionId);
    } else {
      setLoading(false);
    }
  }, [location.search]);

  const fetchUnpaidSessions = async (userId, sessionId) => {
    try {
      setLoading(true);

      const response = await fetch(`${apiUrl}/payment/unpaid-sessions/${userId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        setAllSessions(data);
        
     
        if (Array.isArray(data)) {
          const matchingSession = data.find(session => session.session_id === parseInt(sessionId) || session.session_id === sessionId);
          
          if (matchingSession) {
            setSessionData(matchingSession);
          } else {
            console.error('Session not found in the unpaid sessions list');
          }
        } else {
          console.error('Unexpected response format from API');
        }
      } else {
        console.error('Failed to fetch unpaid sessions:', await response.text());
      }
    } catch (error) {
      console.error('Error fetching unpaid sessions:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      const options = { day: 'numeric', month: 'numeric', year: 'numeric' };
      return new Date(dateString).toLocaleDateString(undefined, options);
    } catch (e) {
      return 'Invalid Date';
    }
  };


  const formatTime = (timeString) => {
    if (!timeString) return 'N/A';
    const [hours, minutes] = timeString.split(':');
    return `${hours}:${minutes}`;
  };


  const formatPrice = (price) => {
    if (price === undefined || price === null) return 'N/A';
    return `Rs. ${price}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!agreeToTerms) {
     
      return;
    }

    if (!stripe || !elements) {
      return;
    }

    const cardElement = elements.getElement(CardElement);

    if (!cardElement) {
  
      return;
    }

    setLoading(true);

    try {
      const { error, paymentMethod } = await stripe.createPaymentMethod({
        type: 'card',
        card: cardElement,
        billing_details: {
          name: cardholderName,
        },
      });

      if (error) {
        setLoading(false);
        return;
      }

      const sessionId = sessionData?.session_id || sessionData?.id;

      const paymentResponse = await fetch(`${apiUrl}/payment/create-payment-intent`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          paymentMethodId: paymentMethod.id,
          amount: sessionData ? sessionData.price * 100 : 0,
          currency: 'PKR',
          sessionId: sessionId,
        }),
      });

      const paymentIntent = await paymentResponse.json();

      const confirmPayment = await stripe.confirmCardPayment(paymentIntent.clientSecret, {
        payment_method: paymentMethod.id,
      });

      if (confirmPayment.error) {
        setError('Payment failed: ' + confirmPayment.error.message);
      } else {
        if (confirmPayment.paymentIntent.status === 'succeeded') {
          try {
            const updateResponse = await fetch(`${apiUrl}/payment/update-payment-status`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
              },
              body: JSON.stringify({
                sessionId: sessionId,
                paymentIntentId: confirmPayment.paymentIntent.id
              })
            });
            
            if (updateResponse.ok) {
              setPaymentSuccess(true);
              localStorage.removeItem('paymentSession');
              setTimeout(() => {
                navigate('/studentPannel?tab=payments');
              }, 3000);
            } else {
              throw new Error('Failed to update payment status');
            }
          } catch (error) {
            console.error('Error updating payment status:', error);
            setError('Payment processed but failed to update session status. Please contact support.');
          }
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    navigate('/studentPannel?tab=payments');
  };


  const SessionDetailsSkeleton = () => (
    <div className="bg-gray-50 rounded-lg p-4 mb-6">
      <h2 className="text-lg font-semibold text-gray-800 mb-3">Session Details</h2>
      <div className="space-y-4 animate-pulse">
        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
        <div className="h-4 bg-gray-200 rounded w-1/2"></div>
        <div className="h-4 bg-gray-200 rounded w-2/3"></div>
        <div className="h-4 bg-gray-200 rounded w-3/5"></div>
        <div className="h-4 bg-gray-200 rounded w-2/5"></div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 relative">
      <button 
        onClick={handleBack} 
        className="absolute top-4 left-4 flex items-center space-x-1 bg-white rounded-md px-3 py-2 text-gray-600 hover:bg-gray-100 transition-colors shadow-sm"
      >
        <ArrowLeft size={16} />
        <span>Back to Payments</span>
      </button>

      <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-6 md:p-8">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800 flex items-center justify-center">
            Session Payment <span className="ml-2">💳</span>
          </h1>
          <p className="text-gray-600 mt-1">Complete your booking with a secure transaction</p>
        </div>

        {paymentSuccess ? (
          <div className="bg-green-50 rounded-lg p-6 mb-6 text-center">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
              <svg className="h-8 w-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
              </svg>
            </div>
            <h2 className="text-xl font-bold text-green-800 mb-2">Payment Successful!</h2>
            <p className="text-green-700 mb-4">Your session has been booked successfully.</p>
            <p className="text-sm text-green-600">Redirecting you to your dashboard...</p>
          </div>
        ) : loading ? (
          <SessionDetailsSkeleton />
        ) : error ? (
          <div className="bg-red-50 rounded-lg p-4 mb-6">
            <h2 className="text-lg font-semibold text-red-800 mb-3">Error</h2>
            <p className="text-red-500">{error}</p>
          </div>
        ) : !sessionData ? (
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-3">Session Details</h2>
            <p className="text-red-500">Session data not available. Please check the URL or try again.</p>
          </div>
        ) : (
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-3">Session Details</h2>
            
            <div className="space-y-2">
              <div className="flex items-center">
                <User size={16} className="text-[#0000E7] mr-2" />
                <span className="text-gray-700 font-medium mr-2">Tutor:</span>
                <span className="text-gray-900">{sessionData.tutor_name || 'N/A'}</span>
              </div>
              
              <div className="flex items-center">
                <Calendar size={16} className="text-[#0000E7] mr-2" />
                <span className="text-gray-700 font-medium mr-2">Date:</span>
                <span className="text-gray-900">{formatDate(sessionData.session_date)}</span>
              </div>
              
              <div className="flex items-center">
                <Clock size={16} className="text-[#0000E7] mr-2" />
                <span className="text-gray-700 font-medium mr-2">Time:</span>
                <span className="text-gray-900">
                  {sessionData.start_time && sessionData.end_time 
                    ? `${formatTime(sessionData.start_time)} - ${formatTime(sessionData.end_time)}` 
                    : 'N/A'}
                </span>
              </div>
              
              <div className="flex items-center">
                <Clock size={16} className="text-[#0000E7] mr-2" />
                <span className="text-gray-700 font-medium mr-2">Duration:</span>
                <span className="text-gray-900">{sessionData.duration ? `${sessionData.duration} minutes` : 'N/A'}</span>
              </div>
              
              <div className="flex items-center font-semibold">
                <CreditCard size={16} className="text-[#0000E7] mr-2" />
                <span className="text-gray-700 font-medium mr-2">Cost:</span>
                <span className="text-gray-900">{formatPrice(sessionData.price)}</span>
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit}>
    
          <div className="mb-6">
            <div className="mb-4">
              <label htmlFor="cardholderName" className="block text-sm font-medium text-gray-700 mb-1">
                Cardholder Name
              </label>
              <input
                id="cardholderName"
                type="text"
                value={cardholderName}
                onChange={(e) => setCardholderName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0000E7] focus:border-[#0000E7]"
                placeholder="Name as it appears on card"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Card Details
              </label>
              <div className="border border-gray-300 rounded-md p-3 focus-within:ring-2 focus-within:ring-[#0000E7] focus-within:border-[#0000E7]">
                <CardElement options={CARD_ELEMENT_OPTIONS} />
              </div>
              <p className="mt-1 text-xs text-gray-500">
                All card information is securely processed and encrypted.
              </p>
            </div>
          </div>

          <div className="mb-6">
            <label className="flex items-start">
              <input
                type="checkbox"
                checked={agreeToTerms}
                onChange={() => setAgreeToTerms(!agreeToTerms)}
                className="mt-1 h-4 w-4 text-[#0000E7] focus:ring-[#0000E7] border-gray-300 rounded"
              />
              <span className="ml-2 text-sm text-gray-600">
                I agree to the 
                <a 
                  href="https://stripe.com/legal/ssa" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-[#0000E7] hover:underline"
                >
                  Terms of Service
                </a> 
                and 
                <a 
                  href="https://docs.stripe.com/refunds" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-[#0000E7] hover:underline"
                >
                  Refund Policy
                </a>.
              </span>
            </label>
          </div>

   
          <button
            type="submit"
            disabled={loading || !agreeToTerms || !sessionData || paymentSuccess}
            className={`w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-md shadow-sm text-white font-medium ${
              agreeToTerms && !loading && sessionData && !paymentSuccess
                ? 'bg-[#0000E7] hover:bg-[#0000c7] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#0000E7]'
                : 'bg-gray-300 cursor-not-allowed'
            } transition-colors duration-200`}
          >
            {loading ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing...
              </>
            ) : (
              <>
                <CreditCard size={18} className="mr-2" />
                Pay Now
              </>
            )}
          </button>
          
          <div className="mt-4 text-center text-xs text-gray-500">
            <p>Payment secured by Stripe</p>
          </div>
        </form>
      </div>
    </div>
  );
};

const PaymentPage = () => {
  const navigate = useNavigate();
  const [stripeLoaded, setStripeLoaded] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    stripePromise
      .then(() => setStripeLoaded(true))
      .catch((err) => {
        console.error('Error loading Stripe:', err);
        setError('Failed to load payment system. Please try again later.');
      });
  }, []);

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-md p-6 max-w-md w-full text-center">
          <div className="text-red-500 mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">Payment Error</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button 
            onClick={() => navigate('/studentPannel?tab=payments')}
            className="px-4 py-2 bg-[#0000E7] text-white rounded-md hover:bg-[#0000c7] transition-colors"
          >
            Return to Payments
          </button>
        </div>
      </div>
    );
  }

  if (!stripeLoaded) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0000E7] mb-4"></div>
          <p className="text-gray-600">Loading payment system...</p>
        </div>
      </div>
    );
  }

  return (
    <Elements stripe={stripePromise}>
      <PaymentForm />
    </Elements>
  );
};

export default PaymentPage;