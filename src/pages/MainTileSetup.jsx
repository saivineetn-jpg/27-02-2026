import React, { useState } from 'react';
import styles from '../styles/MainTileSetup.module.css';
import { FaTrash, FaEdit, FaPlus, FaEye, FaImage, FaCogs, FaLayerGroup, FaUpload } from 'react-icons/fa';

const SubTileDetails = () => {
  const [tiles, setTiles] = useState([
    { id: 1, name: 'Main Event', order: 1, category: 'Mar 19', reward: '500 Pts', stations: 'Station A', action: '/join' },
    { id: 2, name: 'Side Quest', order: 2, category: 'Mar 20', reward: '200 Pts', stations: 'Station B', action: '/play' },
  ]);

  const [subFormData, setSubFormData] = useState({
    name: '', order: '', action: '', category: '', reward: '', trend: '', stations: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const newTile = { ...subFormData, id: Date.now() };
    setTiles([...tiles, newTile]);
    setSubFormData({ name: '', order: '', action: '', category: '', reward: '', trend: '', stations: '' });
  };
const organizations = [
  "Company A",
  "Company B",
  "Non-Profit Org",
  "Educational Institute",
];

  return (
    <div className={styles.container}>
      <div className={styles.glassHeader}>
        <div className={styles.titleIcon}><FaLayerGroup /></div>
        <h2 className={styles.mainTitle}>Sub Tile Configuration</h2>
      </div>

      <div className={styles.formSection}>
        <form className={styles.modernGrid} onSubmit={handleSubmit}>
          <div className={styles.inputWrapper}>
            <label>Tile Name</label>
            <input type="text" placeholder="e.g., Championship Pro" value={subFormData.name}
              onChange={(e) => setSubFormData({ ...subFormData, name: e.target.value })} />
          </div>

          <div className={styles.inputWrapper}>
            <label>List Order</label>
            <input type="number" placeholder="01" value={subFormData.order}
              onChange={(e) => setSubFormData({ ...subFormData, order: e.target.value })} />
          </div>

          <div className={styles.inputWrapper}>
            <label>Logo</label>
            <div className={styles.fileDropZone}>
              <input type="file" id="subLogo" className={styles.hiddenInput} />
              <label htmlFor="subLogo" className={styles.fileLabel}><FaUpload /> Choose Logo</label>
            </div>
          </div>
            <div className={styles.inputWrapper}>
            <label>Banner</label>
            <div className={styles.fileDropZone}>
              <input type="file" id="subBanner" className={styles.hiddenInput} />
              <label htmlFor="subBanner" className={styles.fileLabel}><FaUpload /> Choose Banner</label>
            </div>
          </div>

          <div className={styles.inputWrapper}>
            <label>Webpage URL</label>
            <input type="text" placeholder="https://..." value={subFormData.action}
              onChange={(e) => setSubFormData({ ...subFormData, action: e.target.value })} />
          </div>

          <div className={styles.inputWrapper}>
            <label>Category</label>
            <input type="text" placeholder="Season 1" value={subFormData.category}
              onChange={(e) => setSubFormData({ ...subFormData, category: e.target.value })} />
          </div>

          <div className={styles.inputWrapper}>
            <label>Reward </label>
            <input type="text" placeholder="100 Gems" value={subFormData.reward}
              onChange={(e) => setSubFormData({ ...subFormData, reward: e.target.value })} />
          </div>

          <div className={styles.fullWidthRow}>
            <button type="submit" className={styles.primaryBtn}>
               Update Sub-Tile Details
            </button>
          </div>
        </form>
      </div>

      <div className={styles.tableWrapper}>
        <h3 className={`${styles.subHeading} ${styles.textLight}`}>Registered Sub-Tiles</h3>
        <div className={styles.scrollableTable}>
          <table className={styles.neoTable}>
            <thead>
              <tr>
                <th>S.No</th>
                <th>Identity</th>
                <th>Order</th>
                <th>Tag</th>
                <th>Rewards</th>
                <th>Banner</th>
                <th style={{textAlign: 'right'}}>Management</th>
              </tr>
            </thead>
            <tbody>
              {tiles.map((tile, index) => (
                <tr key={tile.id}>
                  <td>{index + 1}</td>
                  <td className={styles.cellBold}>{tile.name}</td>
                  <td>{tile.order}</td>
                  <td><span className={styles.statusBadge}>{tile.category}</span></td>
                  <td>{tile.reward}</td>
                  <td><FaImage className={styles.imgPreviewIcon} /></td>
                  <td className={styles.actionCell}>
                    <button className={styles.iconBtnEdit} title="Edit"><FaEdit /></button>
                    <button className={styles.iconBtnDelete} title="Delete"><FaTrash /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const MainTileSetup = () => {
  const [leagues, setLeagues] = useState([]);
  const [formData, setFormData] = useState({ 
    orgDetails: '', 
    category: 'ML', 
    orderKey: '', 
    rewards: '' 
  });

  const handleSave = (e) => {
    e.preventDefault();
    const newLeague = {
      id: Date.now(),
      orgName: formData.orgDetails || "New Organization",
      category: formData.category,
      order: formData.orderKey || "0",
      rewards: formData.rewards || "No Rewards",
      status: true,
      image: `https://api.dicebear.com/7.x/initials/svg?seed=${formData.orgDetails || 'A'}`
    };
    setLeagues([...leagues, newLeague]);
    setFormData({ orgDetails: '', category: 'ML', orderKey: '', rewards: '' });
  };

  return (
    <div className={styles.pageViewport}>
      <div className={styles.container}>
        <div className={styles.glassHeader}>
          <div className={styles.titleIcon}><FaCogs /></div>
          <h2 className={styles.mainTitle}>Main Tile Setup</h2>
        </div>

        <form className={styles.modernGrid} onSubmit={handleSave}>
          {/* 1. Organization Details */}
        <div className={styles.inputWrapper}>
  <label>Organization Details</label>
  <select
    value={formData.orgDetails}
    onChange={(e) =>
      setFormData({ ...formData, orgDetails: e.target.value })
    }
  >
    <option value="">Select Organization</option>
    <option value="Company A">Company A</option>
    <option value="Company B">Company B</option>
    <option value="Non-Profit Org">Non-Profit Org</option>
    <option value="Educational Institute">Educational Institute</option>
  </select>
</div>


          {/* 2. Category */}
          <div className={styles.inputWrapper}>
            <label>Category Type</label>
            <select value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})}>
              <option value="ML">Machine Learning</option>
              <option value="Event">E-Sports Event</option>
              <option value="Web">Web3 Portal</option>
              <option value="Gaming">Gaming Arena</option>
            </select>
          </div>

          {/* 3. List of Orders */}
          <div className={styles.inputWrapper}>
             <label>List of Orders (Key)</label>
             <input type="text" placeholder="e.g. ORG_V1_001" value={formData.orderKey} 
                onChange={(e) => setFormData({...formData, orderKey: e.target.value})} />
          </div>

          {/* 4. Rider Logo */}
          <div className={styles.inputWrapper}>
            <label>Rider Logo</label>
            <div className={styles.fileDropZone}>
                <input type="file" id="riderLogo" className={styles.hiddenInput} />
                <label htmlFor="riderLogo" className={styles.fileLabel}><FaUpload /> Upload Logo</label>
            </div>
          </div>

          {/* 5. Rider Banner */}
          <div className={styles.inputWrapper}>
            <label>Rider Banner</label>
            <div className={styles.fileDropZone}>
                <input type="file" id="riderBanner" className={styles.hiddenInput} />
                <label htmlFor="riderBanner" className={styles.fileLabel}><FaUpload /> Upload Banner</label>
            </div>
          </div>

          {/* 6. Rewards */}
          <div className={styles.inputWrapper}>
            <label>Global Rewards</label>
            <input 
                type="text" 
                placeholder="e.g. 5000 XP + Rare NFT" 
                value={formData.rewards}
                onChange={(e) => setFormData({...formData, rewards: e.target.value})}
            />
          </div>

          
        </form>

        <div className={styles.cardContainer}>
          {leagues.map((item) => (
            <div key={item.id} className={styles.neoCard}>
              <div className={styles.cardGlow}></div>
              <div className={styles.cardHeader}>
                <img src={item.image} alt="logo" className={styles.avatar} />
                <div className={styles.headerText}>
                   <h3>{item.orgName}</h3>
                   <div className={styles.badgeRow}>
                    <span className={styles.codeTag}>{item.category}</span>
                    <span className={styles.orderTag}>Order: {item.order}</span>
                   </div>
                </div>
                <label className={styles.toggleSwitch}>
                  <input type="checkbox" defaultChecked={item.status} />
                  <span className={styles.slider}></span>
                </label>
              </div>

              <div className={styles.cardRewardInfo}>
                 <p><strong>Rewards:</strong> {item.rewards}</p>
              </div>
              
              <div className={styles.cardActions}>
                <button className={styles.cardBtn}><FaEdit /> Edit</button>
                <button className={`${styles.cardBtn} ${styles.btnDanger}`}><FaTrash /> Delete</button>
                <button className={styles.cardBtnPrimary}><FaPlus /> Add Tile</button>
                <button className={styles.cardBtn}><FaEye /> View</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <SubTileDetails />
    </div>
  );
};

export default MainTileSetup;