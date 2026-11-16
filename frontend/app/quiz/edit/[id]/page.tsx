import {Suspense} from "react";
import QuizEditor from "@/app/components/quiz-editor/quiz-editor";
import LoadingSpinner from "@/app/components/loading-spinner/loading-spinner";

interface PageProps {
    params: Promise<{ id: string }>;
}

async function EditQuizContent({params}: PageProps) {
    const {id} = await params;
    return <QuizEditor quizId={id}/>;
}

export default function EditQuizPage({params}: PageProps) {
    return (
        <Suspense fallback={<LoadingSpinner message="Loading Quiz..." subMessage="Please wait a moment..."/>}>
            <EditQuizContent params={params}/>
        </Suspense>
    );
}