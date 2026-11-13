export default function LoadingSpinner({
                                           message = "Loading your quiz...",
                                           subMessage = "Please wait a moment while we fetch the questions."
                                       }) {
    return (
        <div className="flex flex-col items-center justify-center min-h-screen gap-4 px-4 text-center bg-gray-50/50">
            <div className="relative flex items-center justify-center">
                <div className="w-14 h-14 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin"></div>
            </div>

            <div className="space-y-1">
                <h2 className="text-lg font-semibold text-gray-800 tracking-tight animate-pulse">
                    {message}
                </h2>
                {subMessage && (
                    <p className="text-sm text-gray-500 max-w-xs">
                        {subMessage}
                    </p>
                )}
            </div>
        </div>
    );
}