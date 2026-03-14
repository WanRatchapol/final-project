import { useState } from 'react';
import { MessageSquare, Reply, Send, ChevronDown, ChevronRight, User } from 'lucide-react';

/**
 * Function 1.4: The Dynamic Recursive Comment System
 *
 * Demonstrates:
 *  - Recursive Component (CommentItem) rendering nested replies 5–6 levels deep
 *  - Recursive State Logic: deep update via immutable spread (Object Trail)
 *  - "Add Reply" inserts into nested Data Structure (tree) without mutation
 *  - Indentation per depth level for visual hierarchy
 *  - Empty state when no comments exist
 *
 * Git Requirement (C3 — Git Stash Workflow):
 *  - git stash x3 during development
 */

// ── Seed data: nested comments tree (5–6 levels) ──
const INITIAL_COMMENTS = [
  {
    id: 1,
    author: 'Alice',
    text: 'Should we split the hotel evenly or by room type?',
    timestamp: '2024-03-10T09:00:00Z',
    replies: [
      {
        id: 2,
        author: 'Bob',
        text: 'I think by room type is fairer — suites cost more.',
        timestamp: '2024-03-10T09:15:00Z',
        replies: [
          {
            id: 3,
            author: 'Charlie',
            text: 'Agreed. Let\'s use the actual rate per room.',
            timestamp: '2024-03-10T09:30:00Z',
            replies: [
              {
                id: 4,
                author: 'Alice',
                text: 'I\'ll add the rates to the expense sheet tonight.',
                timestamp: '2024-03-10T10:00:00Z',
                replies: [
                  {
                    id: 5,
                    author: 'Diana',
                    text: 'Can you also include the tax breakdown?',
                    timestamp: '2024-03-10T10:30:00Z',
                    replies: [
                      {
                        id: 6,
                        author: 'Alice',
                        text: 'Sure — tax is 7% VAT on all rooms.',
                        timestamp: '2024-03-10T11:00:00Z',
                        replies: [],
                      },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        id: 7,
        author: 'Eve',
        text: 'What about the breakfast add-on? Only 3 of us opted in.',
        timestamp: '2024-03-10T09:20:00Z',
        replies: [
          {
            id: 8,
            author: 'Bob',
            text: 'Breakfast should only be charged to those who signed up.',
            timestamp: '2024-03-10T09:45:00Z',
            replies: [],
          },
        ],
      },
    ],
  },
  {
    id: 9,
    author: 'Frank',
    text: 'Reminder: the Grab ride from airport was ฿450 — split 5 ways.',
    timestamp: '2024-03-10T12:00:00Z',
    replies: [],
  },
];

let nextId = 100; // Counter for new comment IDs

/**
 * Function 1.4: updateComments — Recursive deep update (immutable spread)
 *
 * Walks the comment tree and inserts a new reply under the target parentId.
 * Uses the Object Trail pattern: { ...c, replies: [...c.replies, newReply] }
 * Returns a brand-new tree without mutating the original (immutable).
 *
 * @param {Array} comments - Current comments array
 * @param {number} parentId - ID of the comment to reply to
 * @param {Object} newReply - The new reply object to insert
 * @returns {Array} Updated comments tree (new reference)
 */
const updateComments = (comments, parentId, newReply) => {
  return comments.map((c) => {
    if (c.id === parentId) {
      // Found target — insert reply (immutable spread)
      return { ...c, replies: [...c.replies, newReply] };
    }
    if (c.replies && c.replies.length > 0) {
      // Recurse into children
      return { ...c, replies: updateComments(c.replies, parentId, newReply) };
    }
    return c;
  });
};

/**
 * Function 1.4: CommentItem — Recursive Component
 *
 * Renders a single comment and recursively renders its replies.
 * Each depth level gets additional left indentation.
 * "Add Reply" triggers onReply callback which does deep state update.
 */
const CommentItem = ({ comment, depth, onReply }) => {
  const [showReplyInput, setShowReplyInput] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [collapsed, setCollapsed] = useState(false);

  const handleSubmitReply = () => {
    if (!replyText.trim()) return;
    onReply(comment.id, replyText.trim());
    setReplyText('');
    setShowReplyInput(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmitReply();
    }
  };

  // Depth-based styling
  const depthColors = [
    'border-primary-500/30',
    'border-accent-500/30',
    'border-emerald-500/30',
    'border-amber-500/30',
    'border-rose-500/30',
    'border-violet-500/30',
  ];
  const borderColor = depthColors[depth % depthColors.length];

  const timeAgo = (ts) => {
    const d = new Date(ts);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div
      className={`${depth > 0 ? 'ml-4 sm:ml-6 pl-4 border-l-2 ' + borderColor : ''}`}
    >
      <div className="glass-card p-4 mb-3">
        {/* Comment header */}
        <div className="flex items-center gap-2 mb-2">
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
            style={{ backgroundColor: `hsl(${comment.author.charCodeAt(0) * 40 % 360}, 60%, 25%)` }}
          >
            <User className="w-3.5 h-3.5 text-white/80" />
          </div>
          <span className="text-sm font-semibold text-white">{comment.author}</span>
          <span className="text-xs text-white/30">{timeAgo(comment.timestamp)}</span>
          {depth > 0 && (
            <span className="text-[10px] text-white/15 ml-auto">depth {depth}</span>
          )}
        </div>

        {/* Comment body */}
        <p className="text-sm text-white/70 leading-relaxed">{comment.text}</p>

        {/* Actions */}
        <div className="flex items-center gap-3 mt-3">
          <button
            onClick={() => setShowReplyInput(!showReplyInput)}
            className="flex items-center gap-1 text-xs text-white/30 hover:text-primary-400 transition-colors"
          >
            <Reply className="w-3.5 h-3.5" />
            Reply
          </button>
          {comment.replies && comment.replies.length > 0 && (
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="flex items-center gap-1 text-xs text-white/30 hover:text-white/60 transition-colors"
            >
              {collapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              {comment.replies.length} {comment.replies.length === 1 ? 'reply' : 'replies'}
            </button>
          )}
        </div>

        {/* Reply input (Function 1.4: "Add Reply" with deep state update) */}
        {showReplyInput && (
          <div className="flex gap-2 mt-3">
            <input
              type="text"
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Write a reply..."
              className="form-input text-sm flex-1"
              autoFocus
            />
            <button
              onClick={handleSubmitReply}
              disabled={!replyText.trim()}
              className="px-3 py-2 rounded-lg bg-primary-500 hover:bg-primary-600 disabled:opacity-30 transition-all"
            >
              <Send className="w-3.5 h-3.5 text-white" />
            </button>
          </div>
        )}
      </div>

      {/* Function 1.4: Recursive rendering of replies */}
      {!collapsed && comment.replies && comment.replies.length > 0 && (
        <div>
          {comment.replies.map((reply) => (
            <CommentItem
              key={reply.id}
              comment={reply}
              depth={depth + 1}
              onReply={onReply}
            />
          ))}
        </div>
      )}
    </div>
  );
};

/**
 * Function 1.4: TripDiscussionPage
 *
 * Top-level page that holds the comments state (tree).
 * Passes onReply callback down through recursive CommentItem components.
 * Uses updateComments() for deep immutable state updates.
 */
const TripDiscussionPage = () => {
  const [comments, setComments] = useState(INITIAL_COMMENTS);
  const [newTopComment, setNewTopComment] = useState('');
  const [authorName, setAuthorName] = useState('You');

  /**
   * Function 1.4: handleReply — Deep state update via recursive updateComments
   * Creates a new reply object and inserts it into the nested tree immutably.
   */
  const handleReply = (parentId, text) => {
    const newReply = {
      id: nextId++,
      author: authorName,
      text,
      timestamp: new Date().toISOString(),
      replies: [],
    };
    // Function 1.4: Recursive deep update (immutable spread — Object Trail)
    setComments((prev) => updateComments(prev, parentId, newReply));
  };

  /**
   * Add a new top-level comment (not a reply).
   */
  const handleAddTopComment = () => {
    if (!newTopComment.trim()) return;
    const newComment = {
      id: nextId++,
      author: authorName,
      text: newTopComment.trim(),
      timestamp: new Date().toISOString(),
      replies: [],
    };
    setComments((prev) => [...prev, newComment]);
    setNewTopComment('');
  };

  // Count total comments recursively
  const countAll = (arr) => arr.reduce((sum, c) => sum + 1 + countAll(c.replies || []), 0);
  const totalCount = countAll(comments);

  return (
    <div className="page-container">
      <div className="mb-8">
        <h1 className="section-title">Trip Discussion</h1>
        <p className="text-white/40 text-sm mt-1">
          Function 1.4 — Recursive Comment System with Deep State Updates
        </p>
      </div>

      {/* Author name + new comment input */}
      <div className="glass-card p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            placeholder="Your name"
            className="form-input text-sm w-full sm:w-32"
          />
          <input
            type="text"
            value={newTopComment}
            onChange={(e) => setNewTopComment(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleAddTopComment(); }}
            placeholder="Start a new discussion..."
            className="form-input text-sm flex-1"
          />
          <button
            onClick={handleAddTopComment}
            disabled={!newTopComment.trim()}
            className="btn-primary flex items-center justify-center gap-2"
          >
            <MessageSquare className="w-4 h-4" />
            Post
          </button>
        </div>
      </div>

      {/* Comment count */}
      <p className="text-white/30 text-xs mb-4">
        {totalCount} comment{totalCount !== 1 ? 's' : ''} in thread
      </p>

      {/* Empty state */}
      {comments.length === 0 && (
        <div className="flex flex-col items-center justify-center py-24">
          <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-4">
            <MessageSquare className="w-8 h-8 text-white/20" />
          </div>
          <h3 className="text-lg font-semibold text-white/60 mb-2">No comments yet</h3>
          <p className="text-white/30 text-sm">Start the discussion by posting a comment above.</p>
        </div>
      )}

      {/* Function 1.4: Recursive rendering — CommentItem calls itself for replies */}
      <div className="space-y-1">
        {comments.map((comment) => (
          <CommentItem
            key={comment.id}
            comment={comment}
            depth={0}
            onReply={handleReply}
          />
        ))}
      </div>
    </div>
  );
};

export default TripDiscussionPage;
