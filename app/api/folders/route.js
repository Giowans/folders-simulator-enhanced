import fs from "fs/promises";
import path from "path";

const mapDirectoriesRecursive = async (dirPath) => {
  const entries = await fs.readdir(dirPath, { withFileTypes: true });
  const directories = [];
  const files = [];

  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      directories.push({
        name: entry.name,
        path: fullPath,
        type: "folder",
        childs: await mapDirectoriesRecursive(fullPath),
        deletable: true
      });
    } else {
      files.push({
        name: entry.name,
        path: fullPath,
        type: "file"
      });
    }
  }

  return [...directories, ...files];
};


export async function POST(request) {
  try {
    const { name, parentPath } = await request.json();
    const basePath = path.join(process.cwd(), "simulation");
    const newFolderPath = path.join(parentPath ? parentPath : basePath, name);
    console.log("Creating folder at path:", newFolderPath, parentPath);
    await fs.mkdir(newFolderPath, { recursive: true });
    return new Response(JSON.stringify({ message: "Folder created successfully" }), { status: 201 });
  } catch (error) {
    console.error("Error creating folder:", error);
    return new Response(JSON.stringify({ message: "Error creating folder" }), { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const pathParam = searchParams.get("path");
    if (!pathParam) {
      return new Response(JSON.stringify({ message: "Folder path is required" }), { status: 400 });
    }
    await fs.rm(pathParam, { recursive: true, force: true });
    return new Response(JSON.stringify({ message: "Folder deleted successfully" }), { status: 200 });
  } catch (error) {
    console.error("Error deleting folder:", error);
    return new Response(JSON.stringify({ message: "Error deleting folder" }), { status: 500 });
  }
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const pathParam = searchParams.get("path");
    if (pathParam) {
      const folderData = await mapDirectoriesRecursive(path.join(pathParam));
      return new Response(JSON.stringify(folderData), { status: 200 });
    }
    const basePath = path.join(process.cwd(), "simulation");
    const folderData = await mapDirectoriesRecursive(basePath);
    return new Response(JSON.stringify(folderData), { status: 200 });
  } catch (error) {
    console.error("Error reading folders:", error);
    return new Response(JSON.stringify({ message: "Error reading folders "+error }), { status: 500 });
  } 
}

export async function PUT(request) {
    try {
        const { oldPath, newName } = await request.json();
        const newFolderPath = path.join(oldPath.split('\\').slice(0, -1).join('\\'), newName);
        newFolderPath.trim();
        await fs.rename(oldPath, newFolderPath);
        console.log("Renaming folder from", oldPath, "to", newFolderPath);
        return new Response(JSON.stringify({ message: "Folder renamed successfully" }), { status: 200 });
    } catch (error) {
        console.error("Error renaming folder:", error);
        return new Response(JSON.stringify({ message: "Error renaming folder" }), { status: 500 });
    }
}