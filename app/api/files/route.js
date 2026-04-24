import path from "path";
import fs from "fs/promises";

export async function POST(request) {
    try {
        const data = await request.formData();
        const file = data.get("file");
        if (!file) {
            return new Response(JSON.stringify({ message: "No file uploaded" }), { status: 400 });
        }
        const paramPath = data.get("path") || "";
        const basePath = path.join(process.cwd(), "simulation");
        const newFilePath = path.join(paramPath ? paramPath : basePath, file.name);
        console.log("Creating file at path:", newFilePath);
        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        await fs.writeFile(newFilePath, buffer);

        return new Response(JSON.stringify({ message: "File created successfully" }), { status: 201 });
    } catch (error) {
        console.error("Error creating file:", error);
        return new Response(JSON.stringify({ message: "Error creating file" }), { status: 500 });
    }
}

export async function DELETE(request) {
    try {
        const { searchParams } = new URL(request.url);
        const pathParam = searchParams.get("path");
        if (!pathParam) {
            return new Response(JSON.stringify({ message: "File path is required" }), { status: 400 });
        }
        console.log("Deleting file at path:", pathParam);
        await fs.rm(pathParam, { force: true });
        return new Response(JSON.stringify({ message: "File deleted successfully" }), { status: 200 });
    } catch (error) {
        console.error("Error deleting file:", error);
        return new Response(JSON.stringify({ message: "Error deleting file" }), { status: 500 });
    }
}

export async function GET(request) {
    try {
        const basePath = path.join(process.cwd(), "simulation");
        const files = await fs.readdir(basePath, { withFileTypes: true });
        const fileData = files
            .filter(dirent => dirent.isFile())
            .map(dirent => ({ name: dirent.name, path: path.join(basePath, dirent.name) }));
        return new Response(JSON.stringify(fileData), { status: 200 });
    } catch (error) {
        console.error("Error reading files:", error);
        return new Response(JSON.stringify({ message: "Error reading files" }), { status: 500 });
    }
}

export async function PUT(request) {
    try {
        const { oldPath, newName } = await request.json();
        const newFilePath = path.join(oldPath.split('\\').slice(0, -1).join('\\'), newName);
        newFilePath.trim();
        console.log("Renaming file from", oldPath, "to", newFilePath);
        await fs.rename(oldPath.trim(), newFilePath.trim());
        return new Response(JSON.stringify({ message: "File renamed successfully" }), { status: 200 });
    } catch (error) {
        console.error("Error renaming file:", error);
        return new Response(JSON.stringify({ message: "Error renaming file" }), { status: 500 });
    }
}