import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  FaSort,
  FaSortUp,
  FaSortDown,
  FaEdit,
  FaTrash,
  FaEye,
  FaChevronLeft,
  FaChevronRight,
  FaDownload,
  FaSearch
} from 'react-icons/fa';
import './DataTable.css';

const DataTable = ({
  columns,
  data,
  onView,
  onEdit,
  onDelete,
  onSearch,
  onExport,
  loading = false,
  totalPages = 1,
  currentPage = 1,
  onPageChange,
  itemsPerPage = 10,
  sortable = true,
  searchable = true,
  exportable = true,
  title = ''
}) => {
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [searchTerm, setSearchTerm] = useState('');

  const handleSort = (key) => {
    if (!sortable) return;
    
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const getSortIcon = (key) => {
    if (sortConfig.key !== key) return <FaSort className="sort-icon" />;
    return sortConfig.direction === 'asc' ? 
      <FaSortUp className="sort-icon active" /> : 
      <FaSortDown className="sort-icon active" />;
  };

  const sortedData = React.useMemo(() => {
    if (!sortConfig.key) return data;

    return [...data].sort((a, b) => {
      const aVal = a[sortConfig.key];
      const bVal = b[sortConfig.key];
      
      if (typeof aVal === 'string' && typeof bVal === 'string') {
        return sortConfig.direction === 'asc' 
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      }
      
      return sortConfig.direction === 'asc' 
        ? (aVal > bVal ? 1 : -1)
        : (bVal > aVal ? 1 : -1);
    });
  }, [data, sortConfig]);

  const handleSearch = (e) => {
    const term = e.target.value;
    setSearchTerm(term);
    if (onSearch) {
      onSearch(term);
    }
  };

  const handleExport = () => {
    if (onExport) {
      onExport();
    } else {
      // Default export to CSV
      const headers = columns.map(col => col.header).join(',');
      const rows = data.map(row => 
        columns.map(col => {
          const val = row[col.accessor];
          return typeof val === 'string' ? `"${val}"` : val;
        }).join(',')
      ).join('\n');
      
      const csv = `${headers}\n${rows}`;
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `data_${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
    }
  };

  if (loading) {
    return (
      <div className="datatable-loading">
        <div className="spinner"></div>
        <p>Loading data...</p>
      </div>
    );
  }

  return (
    <div className="datatable-container">
      <div className="datatable-header">
        {title && <h3 className="datatable-title">{title}</h3>}
        
        <div className="datatable-actions">
          {searchable && (
            <div className="datatable-search">
              <FaSearch className="search-icon" />
              <input
                type="text"
                placeholder="Search..."
                value={searchTerm}
                onChange={handleSearch}
              />
            </div>
          )}
          
          {exportable && (
            <button className="export-btn" onClick={handleExport}>
              <FaDownload /> Export
            </button>
          )}
        </div>
      </div>

      <div className="datatable-wrapper">
        <table className="datatable">
          <thead>
            <tr>
              {columns.map((column, index) => (
                <th
                  key={index}
                  onClick={() => column.sortable !== false && handleSort(column.accessor)}
                  className={column.sortable !== false ? 'sortable' : ''}
                  style={{ width: column.width }}
                >
                  <div className="th-content">
                    {column.header}
                    {column.sortable !== false && getSortIcon(column.accessor)}
                  </div>
                </th>
              ))}
              {(onView || onEdit || onDelete) && (
                <th className="actions-header">Actions</th>
              )}
            </tr>
          </thead>
          <tbody>
            {sortedData.length > 0 ? (
              sortedData.map((row, rowIndex) => (
                <motion.tr
                  key={row._id || rowIndex}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: rowIndex * 0.02 }}
                >
                  {columns.map((column, colIndex) => (
                    <td key={colIndex}>
                      {column.render ? (
                        column.render(row[column.accessor], row)
                      ) : (
                        <span>{row[column.accessor]}</span>
                      )}
                    </td>
                  ))}
                  
                  {(onView || onEdit || onDelete) && (
                    <td className="actions-cell">
                      <div className="action-buttons">
                        {onView && (
                          <button
                            className="action-btn view"
                            onClick={() => onView(row)}
                            title="View"
                          >
                            <FaEye />
                          </button>
                        )}
                        {onEdit && (
                          <button
                            className="action-btn edit"
                            onClick={() => onEdit(row)}
                            title="Edit"
                          >
                            <FaEdit />
                          </button>
                        )}
                        {onDelete && (
                          <button
                            className="action-btn delete"
                            onClick={() => onDelete(row)}
                            title="Delete"
                          >
                            <FaTrash />
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </motion.tr>
              ))
            ) : (
              <tr>
                <td colSpan={columns.length + ((onView || onEdit || onDelete) ? 1 : 0)} className="no-data">
                  <div className="no-data-content">
                    <p>No data found</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="datatable-pagination">
          <button
            className="pagination-btn"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
          >
            <FaChevronLeft /> Previous
          </button>
          
          <span className="page-info">
            Page {currentPage} of {totalPages}
          </span>
          
          <button
            className="pagination-btn"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            Next <FaChevronRight />
          </button>
        </div>
      )}
    </div>
  );
};

export default DataTable;