import { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import axios from 'axios';

const RatingsCard = () => {
    const [reviews, setReviews] = useState([]);
    const [averageRating, setAverageRating] = useState(0);
    const [showAll, setShowAll] = useState(false);
    const [expandedReview, setExpandedReview] = useState(null);

    const API_URL = import.meta.env.VITE_API_URL;

    const fetchReviews = async () => {
        try {
            const token = document.cookie
                .split('; ')
                .find(row => row.startsWith('token='))
                ?.split('=')[1];

            const profileRes = await axios.get(`${API_URL}/tutor/profile`, {
                headers: { Authorization: `Bearer ${token}` },
            });

            const tutorId = profileRes.data.tutor_id;
            const reviewsRes = await axios.get(`${API_URL}/tutor/getReviews/${tutorId}`);
            const fetchedReviews = reviewsRes.data;

            setReviews(fetchedReviews);

            if (fetchedReviews.length > 0) {
                const total = fetchedReviews.reduce((acc, review) => acc + review.rating, 0);
                const avg = total / fetchedReviews.length;
                setAverageRating(avg.toFixed(1));
            } else {
                setAverageRating(0);
            }
        } catch (err) {
            console.error('Error fetching reviews:', err);
        }
    };

    useEffect(() => {
        fetchReviews();
    }, []);

    const renderStars = (rating) => (
        <div className="flex gap-1">
            {[...Array(5)].map((_, i) => (
                <Star
                    key={i}
                    size={16}
                    className={i < Math.round(rating) ? "text-yellow-400" : "text-gray-300"}
                    fill={i < Math.round(rating) ? "currentColor" : "none"}
                />
            ))}
        </div>
    );

    const handleToggleExpand = (id) => {
        setExpandedReview(prev => (prev === id ? null : id));
    };

    const displayedReviews = showAll ? reviews : reviews.slice(0, 2);

    return (
        <div className="bg-white shadow-md p-6 rounded-2xl w-full max-w-3xl transition-all duration-300">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">Your Ratings & Reviews</h2>

            <div className="mb-6">
                <p className="text-4xl font-bold text-black">{averageRating}</p>
                <div className="mt-1">{renderStars(averageRating)}</div>
                <p className="text-sm text-gray-500 mt-1">
                    Based on {reviews.length} review{reviews.length !== 1 ? 's' : ''}
                </p>
            </div>

            {displayedReviews.map((review) => {
                const isExpanded = expandedReview === review.review_id;
                const shouldTruncate = review.review_text.length > 120;

                return (
                    <div
                        key={review.review_id}
                        className="bg-gray-50 border border-gray-200 p-4 rounded-lg mb-4 hover:shadow transition"
                    >
                        <p className="text-gray-700 text-sm leading-relaxed">
                            <span className="italic">“</span>
                            {shouldTruncate && !isExpanded
                                ? `${review.review_text.slice(0, 120)}...`
                                : review.review_text}
                            <span className="italic">”</span>
                        </p>

                        {shouldTruncate && (
                            <button
                                className="text-blue-600 text-xs mt-2 underline hover:text-blue-800"
                                onClick={() => handleToggleExpand(review.review_id)}
                            >
                                {isExpanded ? 'Show Less' : 'Show More'}
                            </button>
                        )}

                        <div className="flex justify-between items-center mt-3 text-sm text-gray-600">
                            {renderStars(review.rating)}
                            <span>
                                – {review.student_name},{" "}
                                {new Date(review.created_at).toLocaleDateString('en-US', {
                                    day: 'numeric',
                                    month: 'short',
                                    year: 'numeric',
                                })}
                            </span>
                        </div>
                    </div>
                );
            })}

            {reviews.length > 2 && (
                <div className="mt-4">
                    <button
                        onClick={() => setShowAll(!showAll)}
                        className="text-blue-600 text-sm underline hover:text-blue-800 transition"
                    >
                        {showAll ? 'Show Less Reviews' : 'View All Reviews'}
                    </button>
                </div>
            )}
        </div>
    );
};

export default RatingsCard;