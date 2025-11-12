import React, { useEffect, useState } from "react";
import './index.css';

function App() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({
    title: '',
    author: '',
    published_year: '',
    genre: ''
  });

  useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = () => {
    fetch("http://localhost:5000/api/books")
      .then((res) => res.json())
      .then((data) => {
        setBooks(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching books:", err);
        setLoading(false);
      });
  };

  // Function to get genre badge class
  const getGenreClass = (genre) => {
    const genreLower = genre.toLowerCase();
    if (genreLower.includes('fiction') && !genreLower.includes('non')) return 'fiction';
    if (genreLower.includes('non-fiction')) return 'non-fiction';
    if (genreLower.includes('science')) return 'science';
    if (genreLower.includes('fantasy')) return 'fantasy';
    if (genreLower.includes('mystery')) return 'mystery';
    return '';
  };

  // Edit functions
  const handleEdit = (book) => {
    setEditingId(book.id);
    setEditForm({
      title: book.title,
      author: book.author,
      published_year: book.published_year,
      genre: book.genre
    });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditForm({
      title: '',
      author: '',
      published_year: '',
      genre: ''
    });
  };

  const handleSaveEdit = async (bookId) => {
    try {
      const response = await fetch(`http://localhost:5000/api/books/${bookId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(editForm),
      });

      if (response.ok) {
        setEditingId(null);
        fetchBooks(); // Refresh the books list
      } else {
        console.error('Failed to update book');
      }
    } catch (error) {
      console.error('Error updating book:', error);
    }
  };

  const handleDelete = async (bookId) => {
    if (window.confirm('Are you sure you want to delete this book?')) {
      try {
        const response = await fetch(`http://localhost:5000/api/books/${bookId}`, {
          method: 'DELETE',
        });

        if (response.ok) {
          fetchBooks(); // Refresh the books list
        } else {
          console.error('Failed to delete book');
        }
      } catch (error) {
        console.error('Error deleting book:', error);
      }
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-6 library-background">
      <div className="glass-container shadow-2xl rounded-2xl p-8 w-full max-w-6xl fade-in">
        {/* Header */}
        <div className="header-container">
          <h1 className="header-title">📚 Library Management System</h1>
          <p className="header-subtitle">Manage and explore your book collection</p>
        </div>

        {loading ? (
          <div className="loading-state">
            <div className="loading-spinner"></div>
            <p className="loading-text">Loading books...</p>
          </div>
        ) : books.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📖</div>
            <p className="empty-state-text">No books available in the library</p>
          </div>
        ) : (
          <div className="table-container">
            <table className="library-table">
              <thead className="table-header">
                <tr>
                  <th className="table-header-cell">ID</th>
                  <th className="table-header-cell">Title</th>
                  <th className="table-header-cell">Author</th>
                  <th className="table-header-cell">Published Year</th>
                  <th className="table-header-cell">Genre</th>
                  <th className="table-header-cell">Actions</th>
                </tr>
              </thead>
              <tbody className="table-body">
                {books.map((book, index) => (
                  <tr
                    key={book.id}
                    className={`table-row ${index % 2 === 0 ? 'table-row-even' : 'table-row-odd'}`}
                  >
                    <td className="table-cell table-cell-header">{book.id}</td>
                    
                    {/* Title Cell */}
                    <td className="table-cell">
                      {editingId === book.id ? (
                        <input
                          type="text"
                          name="title"
                          value={editForm.title}
                          onChange={handleInputChange}
                          className="edit-input"
                        />
                      ) : (
                        <span className="table-cell-title">{book.title}</span>
                      )}
                    </td>
                    
                    {/* Author Cell */}
                    <td className="table-cell">
                      {editingId === book.id ? (
                        <input
                          type="text"
                          name="author"
                          value={editForm.author}
                          onChange={handleInputChange}
                          className="edit-input"
                        />
                      ) : (
                        <span className="table-cell-author">{book.author}</span>
                      )}
                    </td>
                    
                    {/* Year Cell */}
                    <td className="table-cell">
                      {editingId === book.id ? (
                        <input
                          type="number"
                          name="published_year"
                          value={editForm.published_year}
                          onChange={handleInputChange}
                          className="edit-input"
                        />
                      ) : (
                        <span className="table-cell-year">{book.published_year}</span>
                      )}
                    </td>
                    
                    {/* Genre Cell */}
                    <td className="table-cell">
                      {editingId === book.id ? (
                        <input
                          type="text"
                          name="genre"
                          value={editForm.genre}
                          onChange={handleInputChange}
                          className="edit-input"
                        />
                      ) : (
                        <span className={`genre-badge ${getGenreClass(book.genre)}`}>
                          {book.genre}
                        </span>
                      )}
                    </td>
                    
                    {/* Actions Cell */}
                    <td className="table-cell">
                      <div className="action-buttons">
                        {editingId === book.id ? (
                          <>
                            <button 
                              onClick={() => handleSaveEdit(book.id)}
                              className="btn-save"
                            >
                              Save
                            </button>
                            <button 
                              onClick={handleCancelEdit}
                              className="btn-cancel"
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <>
                            <button 
                              onClick={() => handleEdit(book)}
                              className="btn-edit"
                            >
                              Edit
                            </button>
                            <button 
                              onClick={() => handleDelete(book.id)}
                              className="btn-delete"
                            >
                              Delete
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        
        {!loading && books.length > 0 && (
          <div className="book-count">
            Showing {books.length} book{books.length !== 1 ? 's' : ''} in the library
          </div>
        )}
      </div>
    </div>
  );
}

export default App;