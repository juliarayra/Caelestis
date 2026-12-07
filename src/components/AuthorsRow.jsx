import { useNavigate } from 'react-router-dom';
import { User, ArrowRight } from 'lucide-react';

export function AuthorsRow({ title, authors }) {
  const navigate = useNavigate();

  const handleAuthorClick = (authorId) => {
    navigate(`/autores/${authorId}`);
  };

  const handleSeeAllAuthors = () => {
    navigate('/autores');
  };

  return (
    <div style={styles.rowContainer}>
      <div style={styles.headerWrapper}>
        <h2 style={styles.rowTitle}>{title}</h2>
        <button onClick={handleSeeAllAuthors} style={styles.seeAllBtn}>
          Ver todos os autores <ArrowRight size={16} />
        </button>
      </div>

      <div style={styles.cardsContainer}>
        {authors.map((author) => (
          <div
            key={author.id}
            onClick={() => handleAuthorClick(author.id)}
            style={styles.authorCard}
          >
            <div style={styles.avatarCircle}>
              {author.image ? (
                <img src={author.image} alt={author.name} style={styles.avatarImg} />
              ) : (
                <User size={32} color="#D9AA55" />
              )}
            </div>
            <h4 style={styles.authorName}>{author.name}</h4>
            <span style={styles.bookCount}>{author.booksCount} livro(s)</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const styles = {
  rowContainer: {
    margin: '3rem 0',
    padding: '0 2rem',
  },
  headerWrapper: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: '1.5rem',
  },
  rowTitle: {
    fontSize: '1.4rem',
    fontFamily: 'serif',
    color: '#F3EDFA',
    borderLeft: '3px solid #D9AA55',
    paddingLeft: '10px',
    margin: 0,
  },
  seeAllBtn: {
    background: 'none',
    border: 'none',
    color: '#D9AA55',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '0.9rem',
    fontWeight: 'bold',
  },
  cardsContainer: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
    gap: '1.5rem',
  },
  authorCard: {
    backgroundColor: '#150B33',
    border: '1px solid #281952',
    borderRadius: '12px',
    padding: '1.5rem 1rem',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    cursor: 'pointer',
    transition: 'transform 0.2s ease, border-color 0.2s ease',
  },
  avatarCircle: {
    width: '70px',
    height: '70px',
    borderRadius: '50%',
    border: '2px solid #D9AA55',
    backgroundColor: '#0F0826',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginBottom: '0.8rem',
    boxShadow: '0 4px 15px rgba(217, 170, 85, 0.15)',
  },
  avatarImg: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  authorName: {
    fontSize: '0.9rem',
    color: '#F3EDFA',
    textAlign: 'center',
    marginBottom: '0.2rem',
    fontWeight: '500',
  },
  bookCount: {
    fontSize: '0.75rem',
    color: '#8E82B2',
  },
};