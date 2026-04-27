import { app } from "./app";
const port = process.env.PORT || 3000;


/* app.listen(3000, '10.40.2.215' ,() => {
 //console.log(`Server running on http://localhost:${port}`);
 console.log(`Server running on http://10.40.2.215:${port}`);
}); */

/* app.listen(port,() => {
 console.log(`Server running on http://localhost:${port}`);
 
}); */

app.listen(3000, '0.0.0.0' ,() => {
 //console.log(`Server running on http://localhost:${port}`);
 console.log(`Server running on http://0.0.0.0:${port}`);
});
