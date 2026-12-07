
import {
  BookOpen,
  Heart,
  Sparkles,
  Users,
  LibraryBig
} from 'lucide-react';

export function Sobre() {
  return (
    <main style={styles.container}>
      <section style={styles.hero}>
        <Sparkles size={28} color="#D9AA55" />

        <h1 style={styles.title}>
          Sobre o Caelestis
        </h1>

        <p style={styles.subtitle}>
          Onde cada história encontra seu universo.
        </p>
      </section>

      <section style={styles.intro}>
        <h2 style={styles.sectionTitle}>Nossa história</h2>

        <p style={styles.paragraph}>
          O Caelestis nasceu da paixão pela literatura e da ideia
          de criar um espaço onde leitores pudessem descobrir
          novas histórias, conhecer autores e compartilhar
          experiências através dos livros.
        </p>

        <p style={styles.paragraph}>
          Mais do que uma livraria virtual, somos um ambiente
          pensado para aproximar pessoas do universo literário.
        </p>
      </section>

      <section style={styles.cards}>
        <article style={styles.card}>
          <Heart size={28} color="#D9AA55" />
          <h3>Nossa missão</h3>
          <p>
            Incentivar o hábito da leitura e tornar a descoberta
            de novas histórias uma experiência especial.
          </p>
        </article>

        <article style={styles.card}>
          <Sparkles size={28} color="#D9AA55" />
          <h3>Nossa visão</h3>
          <p>
            Construir uma comunidade literária que conecte
            leitores, autores e editoras.
          </p>
        </article>

        <article style={styles.card}>
          <Users size={28} color="#D9AA55" />
          <h3>Nossos valores</h3>
          <p>
            Criatividade, conhecimento, acessibilidade e
            valorização da literatura.
          </p>
        </article>
      </section>

      <section style={styles.features}>
        <h2 style={styles.sectionTitle}>
          Um universo de possibilidades
        </h2>

        <div style={styles.feature}>
          <BookOpen color="#D9AA55" size={22} />
          <span>Explore livros de diferentes gêneros e categorias.</span>
        </div>

        <div style={styles.feature}>
          <LibraryBig color="#D9AA55" size={22} />
          <span>Conheça autores e editoras.</span>
        </div>

        <div style={styles.feature}>
          <Users color="#D9AA55" size={22} />
          <span>Participe do Clube do Livro e compartilhe suas opiniões.</span>
        </div>
      </section>

      <footer style={styles.footer}>
        <p>Caelestis — Histórias que conectam universos.</p>
      </footer>
    </main>
  );
}

const styles = {
  container: {
    width: '100%',
    maxWidth: '1300px',
    margin: '0 auto',
    padding: '2rem',
    boxSizing: 'border-box',
    color: '#F3EDFA'
  },

  hero: {
    minHeight: '280px',
    background: 'linear-gradient(135deg, #1A103D, #0F0826)',
    border: '1px solid #281952',
    borderRadius: '16px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    gap: '1rem',
    padding: '2rem',
    boxSizing: 'border-box'
  },

  title: {
    fontFamily: 'serif',
    fontSize: '2.8rem',
    color: '#D9AA55',
    margin: 0
  },

  subtitle: {
    color: '#B9ACD8',
    fontSize: '1rem',
    margin: 0
  },

  intro: {
    maxWidth: '900px',
    margin: '4rem auto',
    textAlign: 'center'
  },

  sectionTitle: {
    fontFamily: 'serif',
    fontSize: '1.7rem',
    color: '#D9AA55',
    marginBottom: '1.5rem'
  },

  paragraph: {
    color: '#B9ACD8',
    fontSize: '0.95rem',
    lineHeight: 1.9,
    marginBottom: '1rem'
  },

  cards: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '1.5rem',
    margin: '3rem 0'
  },

  card: {
    backgroundColor: '#150B33',
    border: '1px solid #281952',
    borderRadius: '12px',
    padding: '2rem',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    gap: '0.8rem'
  },

  features: {
    backgroundColor: '#150B33',
    border: '1px solid #281952',
    borderRadius: '12px',
    padding: '2rem',
    marginTop: '3rem'
  },

  feature: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    color: '#B9ACD8',
    marginBottom: '1.2rem',
    fontSize: '0.9rem'
  },

  footer: {
    textAlign: 'center',
    color: '#8E82B2',
    fontSize: '0.85rem',
    marginTop: '3rem',
    padding: '1rem'
  }
};
