
 var toolbarOptions = [
    ['bold', 'italic', 'underline', 'strike'],        // toggled buttons
    ['blockquote', 'code-block'],

    [{ 'header': 1 }, { 'header': 2 }],               // custom button values
    [{ 'list': 'ordered' }, { 'list': 'bullet' }],
    [{ 'script': 'sub' }, { 'script': 'super' }],      // superscript/subscript
    [{ 'indent': '-1' }, { 'indent': '+1' }],          // outdent/indent
    [{ 'direction': 'rtl' }],                         // text direction

    [{ 'size': ['small', false, 'large', 'huge'] }],  // custom dropdown
    [{ 'header': [1, 2, 3, 4, 5, 6, false] }],

    [{ 'color': [] }, { 'background': [] }],          // dropdown with defaults from theme
    [{ 'font': [] }],
    [{ 'align': [] }],

    ['clean'],
    ['image']                                        // remove formatting button
  ];

addEditor = (id) =>{

    var editor = new Quill("#"+id, {
                        
        modules: {
        toolbar: toolbarOptions,
        },
        theme: 'snow',
    });
}

//



// var toolbarOptions = [
//     ['bold', 'italic', 'underline', 'strike'],
//     ['blockquote', 'code-block'],
//     [{ 'list': 'ordered' }, { 'list': 'bullet' }],
//     ['image'], // allow image upload
//     ['clean']
// ];

// // Fixed Questions
// var fixedQuestions = [
//     "1. Problem breakdown",
//     "2. What is the problem?",
//     "3. When did it happen?",
//     "4. Where did it happen?",
//     "5. Impact (How much?)",
//     "6. How was it detected?",
//     "7. Who is responsible?"
// ];

// // Build table HTML
// function buildQATable() {
//     var table = '<table style="width:100%; border-collapse: collapse;">';
//     fixedQuestions.forEach(function(q) {
//         table += `
//         <tr>
//             <td style="width:40%; border:1px solid #ccc; padding:8px; background:#f9f9f9;" contenteditable="false">${q}</td>
//             <td style="width:60%; border:1px solid #ccc; padding:8px;" class="answer-cell"><p><br></p></td>
//         </tr>`;
//     });
//     table += '</table>';
//     return table;
// }

// var quill = new Quill('#editor-container', {
//     theme: 'snow',
//     modules: { toolbar: toolbarOptions }
// });

// // Insert the Q&A table as initial content
// quill.root.innerHTML = buildQATable();

// // Prevent deleting or editing the first column
// quill.root.addEventListener('keydown', function(e) {
//     var sel = window.getSelection();
//     if (sel.anchorNode && sel.anchorNode.parentElement.closest('td[contenteditable="false"]')) {
//         e.preventDefault();
//     }
// });

// // ? Get content (including table) when saving
// function getQADescription() {
//     return quill.root.innerHTML;
// }

// // ? Set content (e.g., when loading from DB)
// function setQADescription(html) {
//     quill.root.innerHTML = html;
// }

