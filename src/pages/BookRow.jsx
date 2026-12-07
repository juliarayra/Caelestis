import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export function BookRow({ title, books }) {
  const rowRef = useRef(null);

  const handleScroll = (direction) => {
    if (rowRef.current) {
      const { scrollLeft, clientWidth } = rowRef.current;
      const scrollAmount = clientWidth * 0.75;
      rowRef.current.scrollTo({
        left: direction === 'left' ? scrollLeft - scrollAmount : scrollLeft + scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  return (
    <div style={styles.rowContainer}>
      <div style={styles.headerWrapper}>
        <h2 style={styles.rowTitle}>{title}</h2>
        <div style={styles.arrowButtons}>
          <button onClick={() => handleScroll('left')} style={styles.arrowBtn}>
            <ChevronLeft size={18} color="#F3EDFA" />
          </button>
          <button onClick={() => handleScroll('right')} style={styles.arrowBtn}>
            <ChevronRight size={18} color="#F3EDFA" />
          </button>
        </div>
      </div>

      <div ref={rowRef} style={styles.cardsContainer}>
        {books.map((book) => (
          <div key={book.id} style={styles.card}>
            <div style={styles.cardImagePlaceholder}>
              <span>{book.title}</span>
            </div>
            <div style={styles.cardInfo}>
              <h4 style={styles.bookTitle}>{book.title}</h4>
              <span style={styles.bookPrice}>R$ {book.price}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const styles = {
  rowContainer: {
    margin: '2.5rem 0',
    paddingLeft: '2rem',
  },
  headerWrapper: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1rem',
    paddingRight: '2rem',
  },
  rowTitle: {
    fontSize: '1.4rem',
    fontFamily: 'serif',
    color: '#F3EDFA',
    borderLeft: '3px solid #D9AA55',
    paddingLeft: '10px',
  },
  arrowButtons: {
    display: 'flex',
    gap: '0.5rem',
  },
  arrowBtn: {
    backgroundColor: '#150B33',
    border: '1px solid #281952',
    borderRadius: '50%',
    width: '32px',
    height: '32px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    transition: 'background 0.2s',
  },
  cardsContainer: {
    display: 'flex',
    gap: '1.2rem',
    overflowX: 'auto',
    scrollBehavior: 'smooth',
    paddingBottom: '1rem',
    scrollbarWidth: 'none', 
    msOverflowStyle: 'none', 
  },
  card: {
    minWidth: '180px',
    maxWidth: '180px',
    backgroundColor: '#0F0826',
    border: '1px solid #281952',
    borderRadius: '12px',
    overflow: 'hidden',
    flexShrink: 0,
    cursor: 'pointer',
    transition: 'transform 0.3s ease',
  },
  cardImagePlaceholder: {
    height: '240px',
    backgroundColor: '#150B33',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    padding: '10px',
    fontSize: '0.8rem',
    color: '#8E82B2',
  },
  cardInfo: {
    padding: '0.8rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.3rem',
  },
  bookTitle: {
    fontSize: '0.9rem',
    color: '#F3EDFA',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  bookPrice: {
    fontSize: '0.8rem',
    color: '#D9AA55',
    fontWeight: 'bold',
  },
};