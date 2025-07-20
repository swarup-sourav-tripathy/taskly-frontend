import React from 'react'

function Container({children}) {
  return (
    <div className='w-full max-w-sm sm:max-w-md md:max-w-2xl lg:max-w-4xl xl:max-w-6xl 2xl:max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8'>
      {children}
    </div>
  );
}

export default Container