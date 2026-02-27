import React, { useState } from "react";
import { Link } from "react-router-dom";
import happyStudying from './happy_studying.png';
import logo from './ustaadonlinelogo.png';

const LandingPage = () => {

    const features = [
        {
            title: "Find Expert Tutors",
            description: "Connect with qualified tutors specialized in your subject area.",
            icon: "👨‍🏫",
        },
        {
            title: "Flexible Scheduling",
            description: "Book sessions that fit your schedule with our flexible system.",
            icon: "🗓️",
        },
        {
            title: "Track Your Progress",
            description: "Monitor your progress with our customized study planner.",
            icon: "📈",
        },
        {
            title: "Secure Payments",
            description: "Pay safely and easily for only the sessions you need.",
            icon: "💳",
        },
    ];

    return (
        <div className="min-h-screen bg-gray-50">
            <nav className="bg-white shadow-sm">
                <div className="max-w-6xl mx-auto px-6 py-4">
                    <div className="flex justify-between items-center">
                        <div className="flex items-center">
                            <Link to="/" className="flex items-center">
                                <img src={logo} alt="UstaadOnline Logo" className="h-10 w-10 mr-2" />
                                <span className="text-3xl font-bold text-indigo-700">UstaadOnline</span>
                            </Link>
                        </div>

                        <div className="flex items-center space-x-4">
                            <Link
                                to="/login"
                                className="border border-indigo-700 font-semibold text-indigo-700 px-4 py-2 rounded-md hover:bg-indigo-700 hover:text-white transition duration-200"
                            >
                                Login
                            </Link>
                            <Link
                                to="/signup"
                                className="bg-indigo-700 text-white px-4 py-2 rounded-md hover:bg-indigo-800 transition duration-200"
                            >
                                Sign Up
                            </Link>
                        </div>

                    </div>
                </div>
            </nav>

            <div className="bg-gradient-to-r from-blue-900 to-indigo-200 text-white">
                <div className="max-w-6xl mx-auto px-6 py-20 md:py-24">
                    <div className="grid md:grid-cols-2 gap-12 items-center">
                        <div className="order-2 md:order-1">
                            <h1 className="text-4xl md:text-5xl font-bold mb-4">
                                Unlock Your Academic Potential
                            </h1>
                            <p className="text-xl mb-8 text-blue-100">
                                Connect with expert tutors, schedule sessions with ease, and achieve your learning goals.
                            </p>
                            <div className="flex flex-wrap gap-4">
                                <Link
                                    to="/signup"
                                    className="bg-white text-blue-600 hover:bg-blue-50 px-6 py-3 rounded-md font-semibold transition duration-200"
                                >
                                    Get Started
                                </Link>
                                <Link
                                    to="/public/browse-tutors"
                                    className="bg-transparent border-2 border-white text-white hover:bg-white hover:text-blue-600 px-6 py-3 rounded-md font-semibold transition duration-200"
                                >
                                    Browse Tutors
                                </Link>
                            </div>
                        </div>
                        <div className="order-1 md:order-2">
                            <div className="bg-white p-4 rounded-xl shadow-xl transform rotate-2">
                                <img src={happyStudying} alt="Happy Studying" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>



            <div className="max-w-6xl mx-auto px-6 py-16">
                <div className="text-center mb-12">
                    <h2 className="text-3xl font-bold text-gray-800">How It Works</h2>
                    <p className="text-gray-600 mt-2 max-w-2xl mx-auto">
                        Getting started with our tutoring platform is simple. Follow these steps to begin your learning journey.
                    </p>
                </div>

                <div className="grid md:grid-cols-4 gap-8">
                    <div className="bg-white p-6 rounded-lg shadow-sm text-center">
                        <div className="bg-blue-100 w-12 h-12 rounded-full flex items-center justify-center text-blue-600 text-xl font-bold mx-auto mb-4">
                            1
                        </div>
                        <h3 className="font-semibold text-gray-800 mb-2">Create an Account</h3>
                        <p className="text-gray-600 text-sm">
                            Sign up and complete your profile.
                        </p>
                    </div>
                    <div className="bg-white p-6 rounded-lg shadow-sm text-center">
                        <div className="bg-blue-100 w-12 h-12 rounded-full flex items-center justify-center text-blue-600 text-xl font-bold mx-auto mb-4">
                            2
                        </div>
                        <h3 className="font-semibold text-gray-800 mb-2">Find a Tutor</h3>
                        <p className="text-gray-600 text-sm">
                            Browse tutors by subject, or name to find your perfect match.
                        </p>
                    </div>
                    <div className="bg-white p-6 rounded-lg shadow-sm text-center">
                        <div className="bg-blue-100 w-12 h-12 rounded-full flex items-center justify-center text-blue-600 text-xl font-bold mx-auto mb-4">
                            3
                        </div>
                        <h3 className="font-semibold text-gray-800 mb-2">Book a Session</h3>
                        <p className="text-gray-600 text-sm">
                            Schedule a session at a time that works for you.
                        </p>
                    </div>
                    <div className="bg-white p-6 rounded-lg shadow-sm text-center">
                        <div className="bg-blue-100 w-12 h-12 rounded-full flex items-center justify-center text-blue-600 text-xl font-bold mx-auto mb-4">
                            4
                        </div>
                        <h3 className="font-semibold text-gray-800 mb-2">Start Learning</h3>
                        <p className="text-gray-600 text-sm">
                            Connect with your tutor online and start improving your skills.
                        </p>
                    </div>
                </div>
            </div>



            <div className="max-w-6xl mx-auto px-6 py-16">
                <div className="text-center mb-12">
                    <h2 className="text-3xl font-bold text-gray-800">Why Choose Our Platform</h2>
                    <p className="text-gray-600 mt-2 max-w-2xl mx-auto">
                        We've designed our tutoring service to provide the best experience for both students and tutors.
                    </p>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {features.map((feature, index) => (
                        <div key={index} className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                            <div className="text-3xl mb-4">{feature.icon}</div>
                            <h3 className="font-semibold text-gray-800 mb-2">{feature.title}</h3>
                            <p className="text-gray-600 text-sm">{feature.description}</p>
                        </div>
                    ))}
                </div>
            </div>


            <div className="bg-gradient-to-r from-blue-900 to-indigo-200 text-white py-16">
                <div className="max-w-6xl mx-auto px-6 text-center">
                    <h2 className="text-3xl font-bold mb-4">Ready to Excel in Your Studies?</h2>
                    <p className="text-xl mb-8 text-blue-100 max-w-2xl mx-auto">
                        Join thousands of students who have improved their grades and confidence with our platform.
                    </p>
                    <div className="flex flex-wrap justify-center gap-4">
                        <Link
                            to="/signup"
                            className="bg-white text-blue-600 hover:bg-blue-50 px-8 py-3 rounded-md font-semibold transition duration-200"
                        >
                            Sign Up Now
                        </Link>

                    </div>
                </div>
            </div>

            <footer className="bg-gray-800 text-gray-300">
                <div className="max-w-6xl mx-auto px-6 py-12">
                    <div className="grid md:grid-cols-2 gap-8">
                        <div>
                            <h3 className="text-white text-lg font-semibold mb-4">UstaadOnline</h3>
                            <p className="text-sm">
                                Connecting students with expert tutors to achieve academic excellence together.
                            </p>
                        </div>
                        <div>
                            <h4 className="text-white font-medium mb-4">Quick Links</h4>
                            <ul className="space-y-2 text-sm">
                                <li><Link to="/" className="hover:text-white">Home</Link></li>
                                <li><Link to="/public/browse-tutors" className="hover:text-white">Find Tutors</Link></li>


                            </ul>
                        </div>
                    </div>
                    <div className="border-t border-gray-700 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center">
                        <p className="text-sm">© 2025 UstaadOnline. All rights reserved.</p>

                    </div>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;