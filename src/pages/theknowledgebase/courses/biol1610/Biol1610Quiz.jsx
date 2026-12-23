import { useParams, useLocation, Navigate } from 'react-router-dom';
import QuizRunner from '../../quiz/QuizRunner';
import { BIOL1610 } from './course';
import { BANK, quizById } from './quizzes';
import './Biol1610.css';

export default function Biol1610Quiz() {
  const { quizId } = useParams();
  const { search } = useLocation();
  const quiz = quizById(quizId);
  if (!quiz) return <Navigate to={BIOL1610.home} replace />;
  return <QuizRunner key={quizId + search} course={BIOL1610} quiz={quiz} bank={BANK} />;
}
