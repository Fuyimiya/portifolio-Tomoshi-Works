import React, { useState, useEffect } from 'react';
import { Star, MessageSquare, Trash2, Send, LogOut, LogIn } from 'lucide-react';
import {
  WorkCommentRecord,
  subscribeWorkComments,
  createWorkComment,
  deleteWorkComment,
} from '../services/studioDatabase';
import { useAccessibility } from '../contexts/AccessibilityContext';
import { formatFirestoreError } from '../firebase';

interface WorkCommentsSectionProps {
  workId: string;
  workTitle: string;
}

export const WorkCommentsSection: React.FC<WorkCommentsSectionProps> = ({
  workId,
  workTitle,
}) => {
  const { user, isAdmin, loginWithGoogle, logout, announce } = useAccessibility();
  const [comments, setComments] = useState<WorkCommentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    const unsubscribe = subscribeWorkComments(
      workId,
      (items) => {
        setComments(items);
        setLoading(false);
      },
      () => {
        setLoading(false);
      }
    );
    return () => unsubscribe();
  }, [workId]);

  const averageRating =
    comments.length > 0
      ? (comments.reduce((sum, item) => sum + item.rating, 0) / comments.length).toFixed(1)
      : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setSubmitting(true);

    try {
      await createWorkComment({ workId, rating, content });
      setContent('');
      setRating(5);
      setSuccessMsg('Avaliação publicada com sucesso!');
      announce('Avaliação publicada nos comentários da obra.');
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err) {
      setErrorMsg(
        formatFirestoreError(err, 'Não foi possível publicar seu comentário agora. Tente novamente.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (commentId: string) => {
    try {
      await deleteWorkComment(commentId);
      announce('Comentário removido.');
    } catch (err) {
      setErrorMsg(formatFirestoreError(err, 'Não foi possível remover o comentário.'));
    }
  };

  const formatDate = (date: Date | null) => {
    if (!date) return 'Agora mesmo';
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(date);
  };

  const isAdminUser = Boolean(isAdmin);

  return (
    <div id="comentarios-obra" className="mb-20">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-purple-400 font-semibold mb-1">
            <MessageSquare className="w-3.5 h-3.5" />
            <span>COMUNIDADE & FEEDBACK DOS LEITORES</span>
          </div>
          <h3 className="font-cinzel text-2xl sm:text-3xl font-bold text-white">
            Avaliações de {workTitle}
          </h3>
        </div>

        <div className="flex items-center gap-2 text-xs sm:text-sm text-zinc-300 tabular-nums">
          <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
          <span className="font-semibold text-white">
            {averageRating ? `${averageRating} / 5.0` : 'Sem avaliações ainda'}
          </span>
          <span aria-hidden="true">·</span>
          <span className="text-zinc-400">
            {comments.length} {comments.length === 1 ? 'comentário' : 'comentários'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Composer (Left) */}
        <div className="lg:col-span-5 bg-[#0f0f17] border border-white/[0.08] rounded-2xl p-6 space-y-5">
          <div>
            <h4 className="font-cinzel text-lg font-bold text-white">Deixe sua Avaliação</h4>
            <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
              Compartilhe sua opinião sobre a arte, narrativa e personagens diretamente no banco de dados da Tomoshi Works.
            </p>
          </div>

          {!user ? (
            <div className="space-y-3 pt-1">
              <p className="text-xs text-zinc-300 leading-relaxed">
                Entre com sua conta Google para publicar comentários autenticados e evitar spam.
              </p>
              <button
                type="button"
                onClick={() => void loginWithGoogle()}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-red-600 to-purple-700 hover:from-red-500 hover:to-purple-600 text-white text-xs font-semibold border border-white/15 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
              >
                <LogIn className="w-4 h-4" />
                <span>Entrar com Google para Comentar</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/[0.08] text-xs">
                <span className="text-zinc-300 truncate">
                  Conectado como <strong className="text-white">{user.displayName || 'Leitor'}</strong>
                </span>
                <button
                  type="button"
                  onClick={logout}
                  className="inline-flex items-center gap-1 text-zinc-400 hover:text-white transition-colors shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sair</span>
                </button>
              </div>

              <div>
                <span className="block text-xs font-medium text-zinc-300 mb-2">
                  Sua nota:
                </span>
                <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Nota de 1 a 5 estrelas">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setRating(value)}
                      aria-label={`${value} ${value === 1 ? 'estrela' : 'estrelas'}`}
                      aria-checked={rating === value}
                      role="radio"
                      className="p-1.5 rounded-lg hover:bg-white/5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                    >
                      <Star
                        className={`w-5 h-5 transition-colors ${
                          value <= rating
                            ? 'text-amber-400 fill-amber-400'
                            : 'text-zinc-600'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="work-comment-input" className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Comentário (máx. 600 caracteres)
                </label>
                <textarea
                  id="work-comment-input"
                  rows={4}
                  minLength={3}
                  maxLength={600}
                  required
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="O que você achou da história e das ilustrações de A Última Lâmina?"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/10 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500 resize-none"
                />
              </div>

              {errorMsg && (
                <p role="alert" className="text-xs text-red-300 bg-red-950/50 border border-red-500/30 rounded-xl p-2.5">
                  {errorMsg}
                </p>
              )}

              {successMsg && (
                <p role="status" className="text-xs text-emerald-300 bg-emerald-950/40 border border-emerald-500/30 rounded-xl p-2.5">
                  {successMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-red-600 to-purple-700 hover:from-red-500 hover:to-purple-600 disabled:opacity-50 text-white text-xs font-semibold border border-white/15 transition-all"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{submitting ? 'Publicando...' : 'Publicar Avaliação'}</span>
              </button>
            </form>
          )}
        </div>

        {/* Comments List (Right) */}
        <div className="lg:col-span-7 space-y-3">
          {loading ? (
            <div className="p-8 rounded-2xl bg-[#0f0f17] border border-white/[0.08] text-center text-xs text-zinc-400">
              Carregando avaliações dos leitores...
            </div>
          ) : comments.length === 0 ? (
            <div className="p-8 rounded-2xl bg-[#0f0f17] border border-white/[0.08] text-center space-y-2">
              <MessageSquare className="w-6 h-6 text-purple-400 mx-auto" />
              <p className="text-sm font-semibold text-white">
                Seja o primeiro leitor a avaliar esta obra
              </p>
              <p className="text-xs text-zinc-400">
                Os comentários publicados aqui ficam salvos permanentemente no banco de dados.
              </p>
            </div>
          ) : (
            comments.map((comment) => {
              const canDelete =
                (Boolean(user) && user?.uid === comment.uid) || isAdminUser;

              return (
                <article
                  key={comment.id}
                  className="p-5 rounded-2xl bg-[#0f0f17] border border-white/[0.08] space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                        <span className="font-bold text-white text-sm">
                          {comment.authorName}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{formatDate(comment.createdAt)}</span>
                      </div>
                      <div className="flex items-center gap-0.5 mt-1" aria-label={`Nota ${comment.rating} de 5`}>
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`w-3.5 h-3.5 ${
                              star <= comment.rating
                                ? 'text-amber-400 fill-amber-400'
                                : 'text-zinc-700'
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => handleDelete(comment.id)}
                        aria-label="Excluir comentário"
                        title="Excluir comentário"
                        className="p-1.5 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-white/5 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <p className="text-sm text-zinc-200 leading-relaxed whitespace-pre-line">
                    {comment.content}
                  </p>
                </article>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
