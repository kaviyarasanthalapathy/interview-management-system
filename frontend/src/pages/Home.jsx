import { Link, useNavigate } from 'react-router-dom';
import { UploadCloud, BarChart2, CheckCircle, ArrowRight, Zap, Shield } from 'lucide-react';
import ResumeUpload from '../components/ResumeUpload';

const Home = () => {
    const navigate = useNavigate();

    const handleUploadSuccess = (data) => {
        // Redirect to dashboard and pass the analysis results
        navigate('/dashboard', {
            state: {
                resume: data.resume,
                jobMatches: data.jobMatches
            }
        });
    };

    return (
        <div className="flex flex-col min-h-screen">
            {/* Hero Section */}
            <header className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
                <div className="absolute inset-0 hero-gradient opacity-10"></div>
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
                    <div className="inline-block mb-4 px-4 py-1.5 rounded-full bg-blue-50 border border-blue-100 text-blue-600 text-sm font-semibold tracking-wide uppercase">
                        AI-Powered Career Growth
                    </div>
                    <h1 className="text-5xl md:text-7xl font-extrabold mb-6 tracking-tight text-gray-900 leading-tight">
                        Optimize your resume with <br />
                        <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-violet-600">
                            Artificial Intelligence
                        </span>
                    </h1>
                    <p className="text-xl md:text-2xl text-gray-600 mb-10 max-w-2xl mx-auto leading-relaxed">
                        Get instant feedback, match with your dream jobs, and stand out from the crowd with our advanced resume analysis tool.
                    </p>

                    <div className="max-w-3xl mx-auto transform hover:scale-[1.01] transition-transform duration-500">
                        <ResumeUpload onUploadSuccess={handleUploadSuccess} />
                        <p className="mt-6 text-sm text-gray-500">
                            By uploading, you agree to our Terms of Service. <br />
                            Want to save your results? <Link to="/register" className="text-blue-600 font-semibold hover:text-blue-800 transition-colors">Create a free account</Link>
                        </p>
                    </div>
                </div>
            </header>

            {/* Features Section */}
            <section className="py-24 bg-white relative">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Why choose ResumeAnalyzer?</h2>
                        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                            Our AI-driven platform provides deep insights that traditional tools miss.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                        <div className="group p-8 rounded-2xl bg-gray-50 border border-gray-100 hover:bg-white hover:shadow-xl hover:shadow-blue-100/50 transition-all duration-300">
                            <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                                <Zap className="h-7 w-7 text-blue-600" />
                            </div>
                            <h3 className="text-xl font-bold mb-3 text-gray-900">Instant Analysis</h3>
                            <p className="text-gray-600 leading-relaxed">
                                Get immediate feedback on your resume's format, keywords, and impact. No waiting time.
                            </p>
                        </div>

                        <div className="group p-8 rounded-2xl bg-gray-50 border border-gray-100 hover:bg-white hover:shadow-xl hover:shadow-violet-100/50 transition-all duration-300">
                            <div className="w-14 h-14 bg-violet-100 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                                <BarChart2 className="h-7 w-7 text-violet-600" />
                            </div>
                            <h3 className="text-xl font-bold mb-3 text-gray-900">Score & Improve</h3>
                            <p className="text-gray-600 leading-relaxed">
                                Receive a comprehensive score and actionable tips to increase your interview chances.
                            </p>
                        </div>

                        <div className="group p-8 rounded-2xl bg-gray-50 border border-gray-100 hover:bg-white hover:shadow-xl hover:shadow-indigo-100/50 transition-all duration-300">
                            <div className="w-14 h-14 bg-indigo-100 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                                <Shield className="h-7 w-7 text-indigo-600" />
                            </div>
                            <h3 className="text-xl font-bold mb-3 text-gray-900">ATS Friendly</h3>
                            <p className="text-gray-600 leading-relaxed">
                                Ensure your resume passes Applicant Tracking Systems used by 99% of Fortune 500 companies.
                            </p>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Home;
