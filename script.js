function fetchUserProfile(userId) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const user = {
        id: userId,
        name: "Nate Oseni",
        email: "nateoseni@email.com",
        username:"nateoseni"
      };
      resolve(user);
    }, 1000);
  });
}

function fetchUserPosts(userId) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const posts = [
  { 
    postId: 1,
    userId: userId, 
    title: "My First Post", 
    content: "This is the content of my first post.",
    },
    {
    postId: 2,
    userId: userId,
    title: "My Second Post",
    content: "This is the content of my second post."
    },
    {
    postId: 3,
    userId: userId,
    title: "My Third Post",
    content: "This is the content of my third post."
    }
];
    resolve(posts);
    }, 1500);
  });
}

function fetchPostComments(postId) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
        // Add random failure (30% chance of error)
        if (Math.random() < 0.3) {
            reject(new Error('Failed to fetch comments'));
            return;
      }
            const comments = [
                {
                commentId: 1,
                postId: postId,
                username: "Nate Oseni",
                comment: "My very first comment"
                },
                {
                commentId: 2,
                postId: postId,
                username: "Nathanoclead",
                comment: "Wow this is great"
                },
                {
                commentId: 3,
                postId: postId,
                username: "greengiant",
                comment: "This is trash"
                }
            ];
            resolve(comments);
        }, 2000);
        });
}

async function fetchDataSequentially(userId) {
  console.log('Starting sequential fetch...');
  const startTime = Date.now();
  
  try {
    // TODO: Step 1 - Await fetchUserProfile
    const user = await fetchUserProfile(1000);
    console.log('User profile retrieved');
    // Log: "User profile retrieved"
    
    // TODO: Step 2 - Await fetchUserPosts
    const posts = await fetchUserPosts(2000);
    console.log('Posts retrieved');
    // Log: "Posts retrieved"
    
    // TODO: Step 3 - Loop through posts and await fetchPostComments for each
    for(let post of posts){
        try{
        const comments = await fetchPostComments(post.postId);
        post.comments = comments;
        console.log('Comments retrieved for post ',post.postId);
        }catch (error){
            console.log("Could not retrieve comments");
            post.comments = [];
        }
    }
    
    const endTime = Date.now();
    console.log(`Sequential fetch took ${endTime - startTime}ms`);
    
    return{
        user,
        posts
    };
    
  } catch (error) {
    console.error('Error in sequential fetch:', error.message);
    return null;
  }
}

async function fetchDataInParallel(userId) {
  console.log('Starting parallel fetch...');
  const startTime = Date.now();
  
  try {
    // TODO: Use Promise.all() to fetch user and posts simultaneously
    // Hint: const [user, posts] = await Promise.all([...]);
    const [user, posts] = await Promise.all([
        fetchUserProfile(userId),
        fetchUserPosts(userId)
    ]);
    console.log('User and posts retrieved simultaneously');
    
    const commentPromise = posts.map(post =>
        fetchPostComments(post.postId)
    );

    const commentsComplete = await Promise.all(commentPromise);

    posts.forEach((post, index) => {
        post.comments = commentsComplete[index];
    });

    
    const endTime = Date.now();
    console.log(`Parallel fetch took ${endTime - startTime}ms`);
    
    return{
        user,
        posts
    };

  } catch (error) {
    console.error('Error in parallel fetch:', error.message);
  }
}


async function fetchDataWithErrorHandling(userId) {
    let user = null;
    let posts = [];
  try {
    [user, posts] = await Promise.all([
        fetchUserProfile(userId),
        fetchUserPosts(userId)
    ]);
    console.log("User and posts retrieved");

    await Promise.all(posts.map(async(post) =>{
        try{
            const comments = await fetchPostComments(post.postId);
            post.comments = comments;
        } catch(error){
            console.warn('Could not fetch comments for post');
            post.comments = [];
        }
   }));

   return {
    user,
    posts
   };

  } catch (error) {
    console.log("Could not fetch User and/or posts");
    return {
        user,
        posts
    };
  }
}

async function getUserContent(userId) {
  console.log('=== Fetching all user content ===');
  
  try {
    // Step 1: Fetch user profile
    const user = await fetchUserProfile(userId);
    console.log('Step 1: User profile retrieved -', user.name);
    
    // Step 2: Fetch user's posts
    // TODO: Complete this step
    const posts = await fetchUserProfile(userId);
    console.log('Step 2: Posts retrieved - ', posts.length);
    
    // Step 3: Fetch comments for all posts
    // TODO: Complete this step
    for(let post of posts){
        try{
            const comments = await fetchPostComments(post.postId);
            post.comments = comments;
        } catch (error){
            console.warn("Comments could not be retrieved");
            post.comments = [];
        }
    }
    console.log('Step 3: Comments retrieved');
    
    // Step 4: Combine all data into one object
    const allContent = {
      user, 
      posts
    };
    
    return allContent;
    
  } catch (error) {
    console.error('Failed to fetch user content:', error.message);
    throw error;
  }
}

document.getElementById('sequentialBtn').addEventListener('click', async () => {
  const results = document.getElementById('results');
  results.innerHTML = "Fetching sequentially...";
  const data = await fetchDataSequentially(1);
  displayResults(data, results);
});
 
document.getElementById('parallelBtn').addEventListener('click', async () => {
  // TODO: Call fetchDataInParallel
  const results = document.getElementById('results');
  // TODO: Display results in the output div
  results.innerHTML = "Fetching in parallel...";
  const data = await fetchDataInParallel(1);
  displayResults(data, results);
});



function displayResults(data, container) {

  container.innerHTML = "";

  if (!data || !data.user) {
    container.innerHTML = `<p>Could not load data</p>`;
    return;
  }

  const userHTML = document.createElement('div');
  userHTML.innerHTML = `
    <h2>${data.user.name}</h2>
    <p>Email: ${data.user.email}</p>
    <p>Username: ${data.user.username}</p>
  `;
  container.appendChild(userHTML);

  data.posts.forEach(post => {

    const postHTML = document.createElement('div');
    postHTML.innerHTML = `
      <h3>${post.title}</h3>
      <p>${post.content}</p>
      <h4>Comments:</h4>
    `;

    if (post.comments && post.comments.length > 0) {
      const commentsList = document.createElement('ul');

      post.comments.forEach(comment => {
        const li = document.createElement('li');
        li.textContent = `${comment.username}: ${comment.comment}`;
        commentsList.appendChild(li);
      });

      postHTML.appendChild(commentsList);
    } else {
      const noComments = document.createElement('p');
      noComments.textContent = "No comments available";
      postHTML.appendChild(noComments);
    }

    container.appendChild(postHTML);
  });

}
