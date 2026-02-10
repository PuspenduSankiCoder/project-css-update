import React from 'react';

const Advisory = () => {
  const facultyMembers = [
//     {
//       icon: 'fas fa-user-tie',
//       name: 'Dr. HIMADRI NATH SAHA',
//       title: 'Professor of Computer Science, MIT',
//       description: 'PhD from Stanford, 50+ publications in AI/ML, NSF Career Award recipient',
//       areas: 'AI Ethics, Machine Learning'
//     },
//     {
//       icon: 'fas fa-user-md',
//       name: 'Prof. HIMADRI NATH SAHA',
//       title: 'Biotechnology Research Head, Cambridge',
//       description: 'Former Research Director at Pfizer, 30+ patents in drug discovery',
//       areas: 'Drug Discovery, CRISPR'
//     },
//     {
//       icon: 'fas fa-atom',
//       name: 'Dr. HIMADRI NATH SAHA',
//       title: 'Quantum Computing Lab, IISc Bangalore',
//       description: 'Young Scientist Awardee, DST-Inspire Faculty, 40+ publications',
//       areas: 'Quantum Computing, Cryptography'
//     }
//   ];
{
      id: 1,
      name: 'Mr.Phillip  Bardford',
      description:'Associate Professor in Residence at The University of Connecticut ',
      location:'Stamford, Connecticut, United States',
      icon: "fa-user-tie"
    },
    {
      id: 2,
      name: "Mr. Soummyo Priyo Chattopadhyay",
      title: "",
      Location : "Canada",
      icon: "fa-chart-line"
    },
    {
      id: 3,
      name: "Michael Rodriguez",
      title: "Cybersecurity Expert",
      expertise: "Former CISO at Fortune 500 companies, 20+ years in network security",
      icon: "fa-shield-alt"
    }
    // {
    //   id: 4,
    //   name: "Dr. Emily Wilson",
    //   title: "Pharmaceutical Researcher",
    //   expertise: "Lead researcher at PharmaCorp, specialized in oncology drug development",
    //   icon: "fa-flask"
    // },
    // {
    //   id: 5,
    //   name: "Alex Thompson",
    //   title: "Robotics Engineer",
    //   expertise: "MIT Robotics Lab alumni, developed autonomous systems for space exploration",
    //   icon: "fa-robot"
    // },
    // {
    //   id: 6,
    //   name: "Priya Sharma",
    //   title: "Data Science Lead",
    //   expertise: "Head of Data Science at TechVision, expert in big data analytics and AI",
    //   icon: "fa-network-wired"
    // }
  ];

  return (
    <section className="section faculty-section" id="faculty">
      <div className="container">
        <div className="section-title">
          <h2>Our Advisers</h2>
          <p>Learn from world-renowned professors and researchers</p>
        </div>
        
        <div className="faculty-grid">
          {facultyMembers.map((faculty, index) => (
            <div key={index} className="faculty-card">
              <div className="faculty-img">
                <i className={`fas ${facultyMembers.icon}`}></i>
              </div>
              <div className="faculty-info">
                <h3>{faculty.name}</h3>
                <p className="faculty-title">{faculty.title}</p>
                <p>{faculty.description}</p>
                <p style={{ marginTop: '10px' }}>
                  <strong>Areas:</strong> {faculty.areas}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Advisory;

