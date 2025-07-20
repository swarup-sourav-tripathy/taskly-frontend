import React from 'react'
import { useLocation } from 'react-router-dom'
import CategoryTodo from '@/Component/CategoryTodo';

function Category() {
  const location = useLocation();
  const path = location.pathname;
  const parts = path.split('/');
  const extracted = parts[2];    
  const category = extracted.charAt(0).toLocaleUpperCase() + extracted.slice(1).toLowerCase()
  // console.log(location.pathname, "category");

  return (
    <div>
      <CategoryTodo category={category} />
    </div>
  )
}

export default Category
