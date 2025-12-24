
import React from 'react';

const Logo: React.FC<{ className?: string }> = ({ className = 'h-16' }) => (
    <img 
        src="https://quranblessing.com/wp-content/uploads/2021/12/cropped-quran-blessing-logo-final.png.webp" 
        alt="Quran Blessing Logo" 
        className={className} 
        style={{ objectFit: 'contain' }}
    />
);

export default Logo;