'use client';
import Image from 'next/image';
import { useEffect, useState } from 'react'

interface Directory {
  path?: string;
  deletable?: boolean;
  type?: 'file' | 'folder';
  name: string;
  childs: Directory[];
}

interface PathNodeProps {
  directorie: Directory;
  addPath: (dir: Directory) => void;
  deletePath: (id: string) => void;
  uploadFile?: (dir: Directory, file: File | undefined) => void;
  updateFileName?: (dir: Directory) => void;
  updateFolderName?: (dir: Directory) => void;
  deleteFile?: (dir: Directory) => void;
  directorieSelected: string | null;
  setDirectorieSelected: (id: string | null) => void;
  changeName: (dir: Directory, name: string) => void;
  toggleCollapse: (dir: Directory) => void;
}


const PathNode = ({directorie, addPath, deletePath, uploadFile, updateFileName, updateFolderName, deleteFile, directorieSelected, setDirectorieSelected, changeName, toggleCollapse}: PathNodeProps) => {

  if(directorie.type === 'file') {
    return (
      <div className='flex flex-row items-center gap-2 ml-8'>
        <i className="text-gray-500 text-lg fi fi-sr-file"></i>
        {directorieSelected === directorie.path ? (
          <>
            <input
              type='text'
              onChange={(e) => changeName(directorie, e.target.value+document.getElementById(`fileExtension-${directorie.path}`)?.textContent)} // Append extension back to the name on change
              defaultValue={directorie.name.split('.')[0]}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  setDirectorieSelected(null);
                  if(updateFileName) {
                    updateFileName(directorie);
                  }
                }
              }}
              onBlur={() => {
                setDirectorieSelected(null);
                changeName(directorie, directorie.name+ document.getElementById(`fileExtension-${directorie.path}`)?.textContent); // Revert to name without extension on blur
                if(updateFileName) {
                  updateFileName(directorie);
                }
              }}
              className='border border-gray-300 rounded p-1'
            />
            <h2 id={`fileExtension-${directorie.path}`}>
              .{directorie.name.split('.')[1]} {/* Show only extension */}
            </h2>
          </>
        ) : (
          <h2 onClick={() => setDirectorieSelected(directorie?.path || null)} className='cursor-pointer'>
            {directorie.name}
          </h2>
        )}
        <button title='Delete file' className='bg-red-500 py-1 px-2 rounded-lg cursor-pointer transition duration-300 ease-in-out hover:bg-red-700' onClick={() => deleteFile && deleteFile(directorie)}>
          <i className="text-white text-sm fi fi-sr-file-minus"></i>
        </button>
      </div>
    )
  }

  return (
    <div className='flex flex-col gap-4 ml-8'>
      <div className='flex flex-row items-center gap-6'>
        <div className='flex flex-row items-center gap-2'>
          <span onClick={() => toggleCollapse(directorie)} className={`cursor-pointer leading-none text-center transition duration-345 ease-in-out ${localStorage.getItem(`collapsed-${directorie.path}`) === 'true' ? 'rotate-90' : ''}`}>
            <i className='fi fi-ss-angle-right'></i>
          </span>
          {directorieSelected === directorie.path ? (
            <input
              type='text'
              value={directorie.name}
              onChange={(e) => changeName(directorie, e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  setDirectorieSelected(null);
                  if(updateFolderName) {
                    updateFolderName(directorie);
                  }
                }
              }}
              onBlur={() => {
                setDirectorieSelected(null);
                if(updateFolderName) {
                  updateFolderName(directorie);
                }
              }}
              className='border border-gray-300 rounded p-1'
            />
          ) : (
            <h2 onClick={() => setDirectorieSelected(directorie?.path || null)} className='cursor-pointer overflow-hidden text-ellipsis whitespace-nowrap'>
              {directorie.name}
            </h2>
          )}
        </div>
        <div className='flex flex-row w-6 overflow-hidden items-center gap-2 transition-all duration-300 ease-in-out hover:w-full'>
          <i className='cursor-pointer text-gray-400 fi fi-rr-menu-dots-vertical' ></i>
          <button title='Add folder' className='py-0.8 px-1 cursor-pointer' onClick={() => addPath(directorie)}>
            <i className="text-gray-400 hover:text-indigo-700 text-lg fi fi-sr-add-folder transition duration-300 ease-in-out hover:text-xl"></i>
          </button>
          {directorie.deletable && (
            <button title='Delete folder' className='py-0.8 px-1 cursor-pointer' onClick={() => deletePath(directorie.path || '')}>
              <i className="text-gray-400 hover:text-red-700 text-lg fi fi-sr-remove-folder transition duration-300 ease-in-out hover:text-xl"></i>
            </button>
          )}
          <>
            <input type='file' id={`file-input-${directorie.path}`} className='hidden' onChange={(e) => uploadFile && uploadFile(directorie, e.target.files?.[0])} />
            <label title='Upload file' htmlFor={`file-input-${directorie.path}`} className='py-0.8 px-1 cursor-pointer'>
              <i className="text-gray-400 hover:text-green-700 text-lg fi fi-br-upload transition duration-300 ease-in-out hover:text-xl"></i>
            </label>
          </>
        </div>
      </div>
      {localStorage.getItem(`collapsed-${directorie.path}`) === 'true' && directorie.childs.length === 0 && (
        <div className='text-gray-500 italic flex flex-row ml-8'>This folder is empty</div>
      )}
      {localStorage.getItem(`collapsed-${directorie.path}`) === 'true' && directorie.childs.map((child) => (
        <PathNode
          key={child.path}
          directorie={child}
          addPath={addPath}
          deletePath={deletePath}
          directorieSelected={directorieSelected}
          setDirectorieSelected={setDirectorieSelected}
          changeName={changeName}
          toggleCollapse={toggleCollapse}
          deleteFile={deleteFile}
          updateFileName={updateFileName}
          updateFolderName={updateFolderName}
          uploadFile={uploadFile}
        />
      ))}
    </div>
  )
}

function App() {
  const [directorieSelected, setDirectorieSelected] = useState<string | null>(null);
  const [directories, setDirectories] = useState([] as Directory[]);


  const fetchDirectoriesFromPath = async () => {
    try {      
      const response = await fetch('/api/folders');
      const data = await response.json();
      setDirectories(data);
    } catch (error) {
      console.error('Error fetching directories:', error);
    }
  }

  const uploadFile = (dir: Directory, file: File | undefined) => {
    if (!file) return;
    const formData = new FormData();
    console.log("Uploading file to directory:", dir);
    formData.append('file', file);
    formData.append('path', dir.path || '');
    try {
      fetch('/api/files', {
        method: 'POST',
        body: formData,
      }).then(() => {
        localStorage.setItem(`collapsed-${dir.path}`, 'true'); // Ensure the folder is expanded to show the new file
        fetchDirectoriesFromPath();
      });
    } catch (error) {
      console.error('Error uploading file:', error);
    }
  }

  const deleteFile = (dir: Directory) => {
    try {
      fetch(`/api/files?path=${encodeURIComponent(dir.path || '')}`, {
        method: 'DELETE',
      }).then(() => {
        fetchDirectoriesFromPath();
      });
    } catch (error) {
      console.error('Error deleting file:', error);
    }
  }

  const updateFileName = (dir: Directory) => {
    try {
      const body = {
        oldPath: dir.path,
        newName: dir.name// Append extension back to the name
      }

      fetch(`/api/files`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)

      }).then(() => {
        fetchDirectoriesFromPath();
      });
    } catch (error) {
      console.error('Error updating file:', error);
    }
  }

  const updateFolderName = (dir: Directory) => {
    try {
      const body = {
        oldPath: dir.path,
        newName: dir.name
      }

      fetch(`/api/folders`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)

      }).then(() => {
        fetchDirectoriesFromPath();
      });
    } catch (error) {
      console.error('Error updating folder:', error);
    }
  }

  useEffect(() => {
    async function fetchData() {
      await fetchDirectoriesFromPath();
    }
    fetchData();
  }, []);
    // Initialize with some default directories
  
  const addPath = async (currentDir: Directory) => {
    const currentPath = currentDir.path ? currentDir.path : "";
    console.log("Adding directory to path:", currentPath);
    if(!localStorage.getItem(`collapsed-${currentPath}`)) {
      await toggleCollapse(currentDir);
    }
    try {
      // Fetch the current folders in path
      const directoriesInPath = await fetch(`/api/folders?path=${encodeURIComponent(currentPath)}`).then(res => res.json());
      const newFolderNameCount = directoriesInPath.filter((dir: Directory) => dir.name.startsWith('New Folder')).length;
      const newDirectory = {
        name: `New Folder${newFolderNameCount ? ` (${newFolderNameCount})` : ''}`,
        parentPath: currentPath
      };
      // Post a new directory to the folders route with the current path as parent
      await fetch('/api/folders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(newDirectory)
      }).then(() => {
        fetchDirectoriesFromPath();
      });
    } catch (error) {
      console.error('Error adding directory:', error);
    }
  }

  const deletePath = (path: string) => {
    // fetch delete to the folders route
    try {     
      fetch(`/api/folders?path=${encodeURIComponent(path)}`, {
        method: 'DELETE',
      }).then(() => {
        localStorage.removeItem(`collapsed-${path}`);
        fetchDirectoriesFromPath();
      });
    } catch (error) {
      console.error('Error deleting folder:', error);
    }
  }

  const changeName = (nodeInfo: Directory, newName: string) => {
    nodeInfo.name = newName;
    setDirectories([...directories])
  }

  const toggleCollapse = async (nodeInfo: Directory) => {
    if(localStorage.getItem(`collapsed-${nodeInfo.path}`) === 'true') {
      localStorage.removeItem(`collapsed-${nodeInfo.path}`);
    } else {
      localStorage.setItem(`collapsed-${nodeInfo.path}`, 'true');
    }
    await fetchDirectoriesFromPath();
  }


  return (
    <div className=' w-[95svw] flex flex-col items-center justify-center h-auto py-6'>
      <Image width={214} height={64} alt='next_logo' src='/nextjs_logo.png' />
      <h2 className='font-normal text-lg italic '>Folders simulator Enhanced</h2>
      <div className='flex flex-row mt-4 items-center justify-center gap-4'>
        <h2 className='font-semibold text-lg'>Add to root: </h2>
        <button
          className='bg-blue-500 text-white px-4 py-2 rounded cursor-pointer hover:bg-blue-700 transition duration-300 ease-in-out'
          onClick={() => addPath({ name: '', path: '', childs: [] })}
        >
          Add Directory
        </button>
        <button>
          <input type='file' id={`file-input-root`} className='hidden' onChange={(e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            uploadFile({ path: '', name: '', childs: [] }, file);
          }} />
          <label htmlFor={`file-input-root`} className='bg-green-500 text-white px-4 py-2 rounded cursor-pointer hover:bg-green-700 transition duration-300 ease-in-out'>
            Upload File
          </label>
        </button>
      </div>
      <div className='my-12 w-3/4 justify-start flex flex-col gap-4'>
          {directories.map((directorie) => (
            <PathNode
              key={directorie.path}
              directorie={directorie}
              addPath={addPath}
              deletePath={deletePath}
              directorieSelected={directorieSelected}
              setDirectorieSelected={setDirectorieSelected}
              changeName={changeName}
              toggleCollapse={toggleCollapse}
              deleteFile={deleteFile}
              updateFileName={updateFileName}
              updateFolderName={updateFolderName}
              uploadFile={uploadFile}
            />
          ))} 
      </div>
    </div>
  )
}

export default App
