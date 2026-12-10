import { API_URL } from "../api.js";
import { useNavigate } from 'react-router-dom';
import { Landmark, ArrowRight } from 'lucide-react';
import { imagemUrl } from '../utils/imagemUrl';

export function PublishersRow({ title, publishers }) {
  const navigate = useNavigate();

  const handlePublisherClick = (publisherId) => {
    navigate(`/editoras/${publisherId}`);
  };

  const handleSeeAllPublishers = () => {
    navigate('/editoras');
  };

  return (
    <div style={styles.rowContainer}>
      <div style={styles.headerWrapper}>
        <h2 style={styles.rowTitle}>{title}</h2>
        <button onClick={handleSeeAllPublishers} style={styles.seeAllBtn}>
          Ver todas as editoras <ArrowRight size={16} />
        </button>
      </div>

      <div style={styles.cardsContainer}>
        {publishers.map((pub) => (
          <div
            key={pub.idEditora}
            onClick={() => handlePublisherClick(pub.idEditora)}
            style={styles.publisherCard}
          >
            <div style={styles.cardContent}>
              {pub.imagem ? (
                <img
                  src={imagemUrl(pub.imagem)}
                  alt={`Logo ${pub.nome}`}
                  style={{
                    width: '90px',
                    height: '90px',
                    objectFit: 'contain',
                    borderRadius: '50%'
                  }}
                />
              ) : (
                <Landmark size={40} color="#D9AA55" />
              )}
              <span style={styles.publisherName}>{pub.nome}</span>
            </div>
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
    gridTemplateColumns: 'repeat(auto-fill, 180px)',
    gap: '1.5rem',
  },
  publisherCard: {
    backgroundColor: '#150B33',
    border: '1px solid #281952',
    borderRadius: '12px',
    padding: '1.5rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    transition: 'transform 0.2s ease, border-color 0.2s ease',
    boxShadow: '0 4px 12px rgba(15, 8, 38, 0.4)',
  },
  cardContent: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '10px',
    textAlign: 'center',
  },
  publisherName: {
    fontSize: '0.95rem',
    color: '#F3EDFA',
    fontWeight: '500',
    fontFamily: 'serif',
    letterSpacing: '0.5px',
  },
};